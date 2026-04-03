import api from '@/lib/axios';
import type { ApiResponse, SubscriptionResponse } from '@/types';

export const subscriptionService = {
  getMy: () =>
    api.get<ApiResponse<SubscriptionResponse>>('/subscriptions/my').then(r => r.data.data),

  cancel: (id: number) =>
    api.delete(`/subscriptions/${id}`),
};
