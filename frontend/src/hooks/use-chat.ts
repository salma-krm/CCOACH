import { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { chatService } from '@/services/chat.service';
import { useChatStore } from '@/stores/chat.store';
import { useAuthStore } from '@/stores/auth.store';
import { useWebSocket } from './use-websocket';
import type { MessageResponse, SendMessageRequest } from '@/types';

export function useChat(otherUserId: number | null) {
  const qc = useQueryClient();
  const { setUnreadCount, incrementUnread } = useChatStore();
  const userId = useAuthStore((s) => s.userId);
  const [realtimeMessages, setRealtimeMessages] = useState<MessageResponse[]>([]);

  // Fetch conversation history
  const { data: historyMessages = [], isLoading } = useQuery({
    queryKey: ['chat', 'conversation', otherUserId],
    queryFn: () => chatService.getConversation(otherUserId!),
    enabled: !!otherUserId,
  });

  // Fetch unread count
  useQuery({
    queryKey: ['chat', 'unread-count'],
    queryFn: async () => {
      const count = await chatService.getUnreadCount();
      setUnreadCount(count);
      return count;
    },
    refetchInterval: 30000,
  });

  // WebSocket for real-time messages
  const handleIncomingMessage = useCallback((msg: MessageResponse) => {
    if (otherUserId && (msg.senderId === otherUserId || msg.receiverId === otherUserId)) {
      setRealtimeMessages((prev) => [...prev, msg]);
      // Mark as read if from current conversation partner
      if (msg.senderId === otherUserId) {
        chatService.markAsRead(otherUserId);
      }
    } else {
      incrementUnread();
    }
  }, [otherUserId, incrementUnread]);

  useWebSocket(handleIncomingMessage);

  // Reset realtime messages when conversation changes
  useEffect(() => {
    setRealtimeMessages([]);
  }, [otherUserId]);

  // Mark as read when opening conversation
  useEffect(() => {
    if (otherUserId) {
      chatService.markAsRead(otherUserId).then(() => {
        qc.invalidateQueries({ queryKey: ['chat', 'unread-count'] });
      });
    }
  }, [otherUserId, qc]);

  // Send message
  const sendMutation = useMutation({
    mutationFn: (data: SendMessageRequest) => chatService.sendMessage(data),
    onSuccess: (msg) => {
      setRealtimeMessages((prev) => [...prev, msg]);
    },
  });

  // Combine history + realtime, deduplicate by id
  const allMessages = [...historyMessages, ...realtimeMessages];
  const uniqueMessages = allMessages.filter(
    (msg, idx, arr) => arr.findIndex((m) => m.id === msg.id) === idx
  );
  uniqueMessages.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  return {
    messages: uniqueMessages,
    isLoading,
    sendMessage: (content: string) => {
      if (otherUserId) {
        sendMutation.mutate({ receiverId: otherUserId, content });
      }
    },
    isSending: sendMutation.isPending,
  };
}
