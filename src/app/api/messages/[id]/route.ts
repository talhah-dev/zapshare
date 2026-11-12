import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { textMessages } from "@/db/schema";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as { isPinned?: unknown };

    if (typeof body.isPinned !== "boolean") {
      return NextResponse.json(
        { error: "isPinned boolean is required." },
        { status: 400 }
      );
    }

    await db
      .update(textMessages)
      .set({ isPinned: body.isPinned })
      .where(eq(textMessages.id, id));

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to update pin state";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    await db.delete(textMessages).where(eq(textMessages.id, id));

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to delete text message";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

