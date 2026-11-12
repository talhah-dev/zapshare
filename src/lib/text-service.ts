import { TextMessageItem } from "@/types/share";

export interface FetchTextMessagesResult {
  items: TextMessageItem[];
  error?: string;
}

async function parseErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const data = (await response.json()) as { error?: string };
    return data.error || fallback;
  } catch {
    return fallback;
  }
}

export async function getTextMessages(
  roomCode: string = "public"
): Promise<FetchTextMessagesResult> {
  const normalized = roomCode.trim().toLowerCase() || "public";

  try {
    const response = await fetch(
      `/api/messages?roomCode=${encodeURIComponent(normalized)}`,
      { cache: "no-store" }
    );
    if (!response.ok) {
      const error = await parseErrorMessage(response, "Failed to fetch text messages");
      return { items: [], error };
    }
    const data = (await response.json()) as { items?: TextMessageItem[] };
    return { items: data.items ?? [] };
  } catch (error) {
    return {
      items: [],
      error: error instanceof Error ? error.message : "Failed to fetch text messages",
    };
  }
}

export async function addTextMessage(
  content: string,
  roomCode: string = "public"
): Promise<TextMessageItem> {
  const normalized = roomCode.trim().toLowerCase() || "public";
  const response = await fetch("/api/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content, roomCode: normalized }),
  });

  if (!response.ok) {
    throw new Error(
      await parseErrorMessage(response, "Failed to insert text message into database.")
    );
  }

  const data = (await response.json()) as { item: TextMessageItem };
  return data.item;
}

export async function removeTextMessage(id: string): Promise<boolean> {
  const response = await fetch(`/api/messages/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, "Failed to delete text message."));
  }
  return true;
}

export async function updateTextMessagePin(
  id: string,
  isPinned: boolean
): Promise<boolean> {
  const response = await fetch(`/api/messages/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ isPinned }),
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, "Failed to update pin state."));
  }
  return true;
}

export async function clearAllTextMessageRecords(
  roomCode: string = "public"
): Promise<boolean> {
  const normalized = roomCode.trim().toLowerCase() || "public";
  const response = await fetch(
    `/api/messages?roomCode=${encodeURIComponent(normalized)}`,
    { method: "DELETE" }
  );

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, "Failed to clear text messages."));
  }
  return true;
}
