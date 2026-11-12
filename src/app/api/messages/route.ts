import { NextRequest, NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { textMessages, type TextMessageRow } from "@/db/schema";
import type { TextMessageItem } from "@/types/share";

function normalizeRoomCode(roomCode: string | null | undefined): string {
  return (roomCode ?? "").trim().toLowerCase() || "public";
}

function toTextMessageItem(row: TextMessageRow): TextMessageItem {
  return {
    id: row.id,
    content: row.content,
    createdAt: row.createdAt.toISOString(),
    charCount: row.charCount,
    wordCount: row.wordCount,
    isPinned: row.isPinned,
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
      .from(textMessages)
      .where(eq(textMessages.roomCode, roomCode))
      .orderBy(desc(textMessages.createdAt));

    return NextResponse.json({
      items: rows.map(toTextMessageItem),
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch text messages";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      content?: unknown;
      roomCode?: unknown;
    };

    if (typeof body.content !== "string" || !body.content.trim()) {
      return NextResponse.json(
        { error: "Message content is required." },
        { status: 400 }
      );
    }

    const content = body.content;
    const roomCode = normalizeRoomCode(
      typeof body.roomCode === "string" ? body.roomCode : undefined
    );
    const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
    const charCount = content.length;

    const [inserted] = await db
      .insert(textMessages)
      .values({
        content,
        charCount,
        wordCount,
        isPinned: false,
        roomCode,
      })
      .returning();

    return NextResponse.json(
      { item: toTextMessageItem(inserted) },
      { status: 201 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to save text message";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const roomCode = normalizeRoomCode(
      request.nextUrl.searchParams.get("roomCode")
    );

    await db.delete(textMessages).where(eq(textMessages.roomCode, roomCode));

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to clear text messages";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

