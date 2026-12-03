import { upload } from "@vercel/blob/client";
import { SharedFileItem } from "@/types/share";

export interface FetchSharedFilesResult {
  files: SharedFileItem[];
  error?: string;
}

const MULTIPART_THRESHOLD_BYTES = 5 * 1024 * 1024; // 5 MB

async function parseErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const data = (await response.json()) as { error?: string };
    return data.error || fallback;
  } catch {
    return fallback;
  }
}

export async function getSharedFiles(
  roomCode: string = "public"
): Promise<FetchSharedFilesResult> {
  const normalized = roomCode.trim().toLowerCase() || "public";

  try {
    const response = await fetch(
      `/api/files?roomCode=${encodeURIComponent(normalized)}`,
      { cache: "no-store" }
    );
    if (!response.ok) {
      const error = await parseErrorMessage(response, "Failed to fetch shared files");
      return { files: [], error };
    }
    const data = (await response.json()) as { files?: SharedFileItem[] };
    return { files: data.files ?? [] };
  } catch (error) {
    return {
      files: [],
      error: error instanceof Error ? error.message : "Failed to fetch shared files",
    };
  }
}

export async function uploadFileToStorage(
  file: File,
  roomCode: string = "public",
  onProgress?: (percentage: number) => void
): Promise<SharedFileItem> {
  const normalized = roomCode.trim().toLowerCase() || "public";
  const sanitizedName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const blobPath = `airforshare/${normalized}/${Date.now()}-${sanitizedName}`;

  // Upload directly from browser to Vercel Blob (bypasses 4.5 MB serverless body limit;
  // automatically uses multipart chunked upload for large files like 100 MB+)
  const blob = await upload(blobPath, file, {
    access: "public",
    handleUploadUrl: "/api/files/upload",
    contentType: file.type || "application/octet-stream",
    multipart: file.size > MULTIPART_THRESHOLD_BYTES,
    onUploadProgress: (progress) => {
      onProgress?.(progress.percentage);
    },
  });

  const response = await fetch("/api/files", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: file.name,
      size: file.size,
      type: file.type || "application/octet-stream",
      storagePath: blob.pathname,
      publicUrl: blob.url,
      roomCode: normalized,
    }),
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, "Failed to save file metadata."));
  }

  const data = (await response.json()) as { file: SharedFileItem };
  return data.file;
}

export async function removeSharedFile(
  id: string,
  _storagePath?: string
): Promise<boolean> {
  void _storagePath;
  const response = await fetch(`/api/files/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, "Failed to remove file."));
  }
  return true;
}

export async function clearAllSharedFileRecords(
  roomCode: string = "public"
): Promise<boolean> {
  const normalized = roomCode.trim().toLowerCase() || "public";
  const response = await fetch(
    `/api/files?roomCode=${encodeURIComponent(normalized)}`,
    { method: "DELETE" }
  );

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, "Failed to clear shared files."));
  }
  return true;
}
