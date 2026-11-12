"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { SharedFileItem } from "@/types/share";
import {
  getSharedFiles,
  removeSharedFile,
  clearAllSharedFileRecords,
} from "@/lib/file-service";
import { useRoom } from "@/components/providers/room-provider";
import { toast } from "sonner";

export function useSharedFiles(roomCodeParam?: string) {
  const queryClient = useQueryClient();
  const roomContext = useRoom();
  const roomCode = (roomCodeParam || roomContext.roomCode || "public")
    .trim()
    .toLowerCase();

  const query = useQuery({
    queryKey: ["shared-files", roomCode],
    queryFn: async () => {
      const result = await getSharedFiles(roomCode);
      if (result.error) {
        toast.error(`Database error: ${result.error}`);
        throw new Error(result.error);
      }
      return result.files;
    },
    refetchInterval: 4000,
    refetchOnWindowFocus: true,
  });

  const addUploadedFiles = (newFiles: SharedFileItem[]) => {
    queryClient.setQueryData<SharedFileItem[]>(
      ["shared-files", roomCode],
      (prev = []) => {
        const filteredNew = newFiles.filter(
          (nf) => !prev.some((pf) => pf.id === nf.id)
        );
        return [...filteredNew, ...prev];
      }
    );
  };

  const deleteMutation = useMutation({
    mutationFn: ({
      id,
      storagePath,
    }: {
      id: string;
      storagePath?: string;
    }) => removeSharedFile(id, storagePath),
    onSuccess: (_, { id }) => {
      queryClient.setQueryData<SharedFileItem[]>(
        ["shared-files", roomCode],
        (prev = []) => prev.filter((file) => file.id !== id)
      );
      toast.info("File removed");
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Failed to remove file";
      toast.error(msg);
    },
  });

  const clearAllMutation = useMutation({
    mutationFn: () => clearAllSharedFileRecords(roomCode),
    onSuccess: () => {
      queryClient.setQueryData<SharedFileItem[]>(["shared-files", roomCode], []);
      toast.info("All shared files cleared");
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Failed to clear files";
      toast.error(msg);
    },
  });

  return {
    files: query.data ?? [],
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error,
    addUploadedFiles,
    deleteFile: (id: string, storagePath?: string) =>
      deleteMutation.mutateAsync({ id, storagePath }),
    clearAll: clearAllMutation.mutateAsync,
  };
}
