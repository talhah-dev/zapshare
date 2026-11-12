import { NextRequest, NextResponse } from "next/server";
import { del } from "@vercel/blob";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { sharedFiles } from "@/db/schema";

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    const [existing] = await db
      .select({
        id: sharedFiles.id,
        publicUrl: sharedFiles.publicUrl,
      })
      .from(sharedFiles)
      .where(eq(sharedFiles.id, id))
      .limit(1);

    const token = process.env.BLOB_READ_WRITE_TOKEN;
    if (existing?.publicUrl && token) {
      await del(existing.publicUrl, { token }).catch(() => {
        // Proceed with DB cleanup even if the blob was already deleted
      });
    }

    await db.delete(sharedFiles).where(eq(sharedFiles.id, id));

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to delete shared file";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

