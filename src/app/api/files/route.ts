import { NextRequest, NextResponse } from "next/server";
import { del, put } from "@vercel/blob";
import { desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { sharedFiles, type SharedFileRow } from "@/db/schema";
import { detectFileCategory, formatFileSize } from "@/lib/formatters";
import type { FileCategory, SharedFileItem } from "@/types/share";

function normalizeRoomCode(roomCode: string | null | undefined): string {
  return (roomCode ?? "").trim().toLowerCase() || "public";
}

function toSharedFileItem(row: SharedFileRow): SharedFileItem {
  const category = (row.category || "other") as FileCategory;
  return {
    id: row.id,
    name: row.name,
    size: Number(row.size),
    formattedSize: row.formattedSize,
    type: row.type,
    category,
    createdAt: row.createdAt.toISOString(),
    storagePath: row.storagePath,
    publicUrl: row.publicUrl,
    previewUrl: category === "image" ? row.publicUrl : undefined,
    roomCode: row.roomCode,
  };
}

export async function GET(request: NextRequest) {
  try {
    const roomCode = normalizeRoomCode(
      request.nextUrl.searchParams.get("roomCode")
    );

    const rows = await db
      .select()
      .from(sharedFiles)
      .where(eq(sharedFiles.roomCode, roomCode))
      .orderBy(desc(sharedFiles.createdAt));

    return NextResponse.json({
      files: rows.map(toSharedFileItem),
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch shared files";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") || "";

    // Direct client-upload metadata registration (supports 100 MB+ / multi-GB files)
    if (contentType.includes("application/json")) {
      const body = (await request.json()) as {
        name?: unknown;
        size?: unknown;
        type?: unknown;
        storagePath?: unknown;
        publicUrl?: unknown;
        roomCode?: unknown;
      };

      if (
        typeof body.name !== "string" ||
        typeof body.size !== "number" ||
        typeof body.storagePath !== "string" ||
        typeof body.publicUrl !== "string"
      ) {
        return NextResponse.json(
          { error: "Invalid file metadata payload." },
          { status: 400 }
        );
      }

      const fileType =
        typeof body.type === "string" && body.type
          ? body.type
          : "application/octet-stream";
      const roomCode = normalizeRoomCode(
        typeof body.roomCode === "string" ? body.roomCode : undefined
      );
      const category = detectFileCategory(body.name, fileType);
      const formattedSize = formatFileSize(body.size);

      const [inserted] = await db
        .insert(sharedFiles)
        .values({
          name: body.name,
          size: body.size,
          formattedSize,
          type: fileType,
          category,
          storagePath: body.storagePath,
          publicUrl: body.publicUrl,
          roomCode,
        })
        .returning();

      return NextResponse.json(
        { file: toSharedFileItem(inserted) },
        { status: 201 }
      );
    }

    // Legacy multipart form-data fallback for small server-proxied uploads
    const token = process.env.BLOB_READ_WRITE_TOKEN;
    if (!token) {
      return NextResponse.json(
        { error: "BLOB_READ_WRITE_TOKEN is not configured." },
        { status: 500 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const roomCodeInput = formData.get("roomCode");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "File is required in multipart form data." },
        { status: 400 }
      );
    }

    const roomCode = normalizeRoomCode(
      typeof roomCodeInput === "string" ? roomCodeInput : undefined
    );
    const category = detectFileCategory(file.name, file.type);
    const formattedSize = formatFileSize(file.size);
    const sanitizedName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const blobPath = `airforshare/${roomCode}/${Date.now()}-${sanitizedName}`;

    const blob = await put(blobPath, file, {
      access: "public",
      token,
      contentType: file.type || "application/octet-stream",
    });

    const [inserted] = await db
      .insert(sharedFiles)
      .values({
        name: file.name,
        size: file.size,
        formattedSize,
        type: file.type || "application/octet-stream",
        category,
        storagePath: blob.pathname,
        publicUrl: blob.url,
        roomCode,
      })
      .returning();

    return NextResponse.json(
      { file: toSharedFileItem(inserted) },
      { status: 201 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to upload file";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const roomCode = normalizeRoomCode(
      request.nextUrl.searchParams.get("roomCode")
    );

    const rows = await db
      .select({
        id: sharedFiles.id,
        publicUrl: sharedFiles.publicUrl,
      })
      .from(sharedFiles)
      .where(eq(sharedFiles.roomCode, roomCode));

    if (rows.length > 0) {
      const urls = rows.map((row) => row.publicUrl).filter(Boolean);
      const token = process.env.BLOB_READ_WRITE_TOKEN;
      if (urls.length > 0 && token) {
        await del(urls, { token }).catch(() => {
          // Proceed with DB cleanup even if an external blob was already removed
        });
      }

      const ids = rows.map((row) => row.id);
      await db.delete(sharedFiles).where(inArray(sharedFiles.id, ids));
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to clear shared files";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
