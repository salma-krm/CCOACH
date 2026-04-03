import api from '@/lib/axios';
import type { ApiResponse, UserResponse, StatisticsResponse, CreateSubscriptionRequest, SubscriptionResponse } from '@/types';

export const adminService = {
  getUsers: (role?: string, status?: string) =>
    api.get<ApiResponse<UserResponse[]>>('/admin/users', { params: { role, status } }).then(r => r.data.data),

  getUserById: (id: number) =>
    api.get<ApiResponse<UserResponse>>(`/admin/users/${id}`).then(r => r.data.data),

  searchUsers: (query: string) =>
    api.get<ApiResponse<UserResponse[]>>('/admin/users/search', { params: { query } }).then(r => r.data.data),

  blockUser: (id: number) =>
    api.patch<ApiResponse<UserResponse>>(`/admin/users/${id}/block`).then(r => r.data.data),

  unblockUser: (id: number) =>
    api.patch<ApiResponse<UserResponse>>(`/admin/users/${id}/unblock`).then(r => r.data.data),

  getStatistics: () =>
    api.get<ApiResponse<StatisticsResponse>>('/admin/statistics').then(r => r.data.data),

  createSubscription: (data: CreateSubscriptionRequest) =>
    api.post<ApiResponse<SubscriptionResponse>>('/admin/subscriptions', data).then(r => r.data.data),
};
