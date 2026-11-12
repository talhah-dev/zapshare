"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { TextMessageItem } from "@/types/share";
import {
  getTextMessages,
  addTextMessage,
  removeTextMessage,
  updateTextMessagePin,
  clearAllTextMessageRecords,
} from "@/lib/text-service";
import { useRoom } from "@/components/providers/room-provider";
import { toast } from "sonner";

export function useTextMessages(roomCodeParam?: string) {
  const queryClient = useQueryClient();
  const roomContext = useRoom();
  const roomCode = (roomCodeParam || roomContext.roomCode || "public")
    .trim()
    .toLowerCase();

  const query = useQuery({
    queryKey: ["text-messages", roomCode],
    queryFn: async () => {
      const result = await getTextMessages(roomCode);
      if (result.error) {
        toast.error(`Database error: ${result.error}`);
        throw new Error(result.error);
      }
      return result.items;
    },
    refetchInterval: 4000,
    refetchOnWindowFocus: true,
  });

  const addMutation = useMutation({
    mutationFn: (content: string) => addTextMessage(content, roomCode),
    onSuccess: (newItem) => {
      queryClient.setQueryData<TextMessageItem[]>(
        ["text-messages", roomCode],
        (prev = []) => {
          const exists = prev.some((item) => item.id === newItem.id);
          return exists ? prev : [newItem, ...prev];
        }
      );
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Failed to save text";
      toast.error(`Database error: ${msg}`);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: removeTextMessage,
    onSuccess: (_, id) => {
      queryClient.setQueryData<TextMessageItem[]>(
        ["text-messages", roomCode],
        (prev = []) => prev.filter((item) => item.id !== id)
      );
      toast.info("Text note deleted");
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Failed to delete";
      toast.error(msg);
    },
  });

  const togglePinMutation = useMutation({
    mutationFn: ({ id, isPinned }: { id: string; isPinned: boolean }) =>
      updateTextMessagePin(id, isPinned),
    onSuccess: (_, { id, isPinned }) => {
      queryClient.setQueryData<TextMessageItem[]>(
        ["text-messages", roomCode],
        (prev = []) =>
          prev.map((item) => (item.id === id ? { ...item, isPinned } : item))
      );
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Failed to update pin";
      toast.error(msg);
    },
  });

  const clearAllMutation = useMutation({
    mutationFn: () => clearAllTextMessageRecords(roomCode),
    onSuccess: () => {
      queryClient.setQueryData<TextMessageItem[]>(["text-messages", roomCode], []);
      toast.info("All text notes cleared");
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Failed to clear notes";
      toast.error(msg);
    },
  });

  return {
    messages: query.data ?? [],
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error,
    addMessage: addMutation.mutateAsync,
    deleteMessage: deleteMutation.mutateAsync,
    togglePin: (id: string) => {
      const target = (query.data ?? []).find((item) => item.id === id);
      if (target) {
        return togglePinMutation.mutateAsync({
          id,
          isPinned: !target.isPinned,
        });
      }
    },
    clearAll: clearAllMutation.mutateAsync,
  };
}
