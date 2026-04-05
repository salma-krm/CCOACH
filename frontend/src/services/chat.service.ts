import api from '@/lib/axios';
import type { ApiResponse, MessageResponse, SendMessageRequest } from '@/types';

export const chatService = {
  sendMessage: (data: SendMessageRequest) =>
    api.post<ApiResponse<MessageResponse>>('/chat/send', data).then(r => r.data.data),

  getConversation: (otherUserId: number) =>
    api.get<ApiResponse<MessageResponse[]>>(`/chat/conversation/${otherUserId}`).then(r => r.data.data),

  markAsRead: (senderId: number) =>
    api.post<ApiResponse<void>>(`/chat/read/${senderId}`),

  getUnreadCount: () =>
    api.get<ApiResponse<number>>('/chat/unread-count').then(r => r.data.data),

  getContacts: () =>
    api.get<ApiResponse<{ id: number; firstName: string; lastName: string; lastMessage?: string; lastMessageAt?: string }[]>>('/chat/contacts').then(r => r.data.data),
};
