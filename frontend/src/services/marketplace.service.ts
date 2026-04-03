import api from '@/lib/axios';
import type { ApiResponse, ProductResponse } from '@/types';
import type { CreateOrderRequest, OrderResponse, StripeCheckoutSessionResponse } from '@/types/marketplace';

export const marketplaceService = {
  browseProducts: () =>
    api.get<ApiResponse<ProductResponse[]>>('/client/marketplace/products').then(r => r.data.data),

  createOrder: (data: CreateOrderRequest) =>
    api.post<ApiResponse<OrderResponse>>('/client/marketplace/orders', data).then(r => r.data.data),

  createCheckoutSession: (orderId: number) =>
    api.post<ApiResponse<StripeCheckoutSessionResponse>>(`/client/marketplace/orders/${orderId}/checkout-session`).then(r => r.data.data),

  getOrders: () =>
    api.get<ApiResponse<OrderResponse[]>>('/client/marketplace/orders').then(r => r.data.data),

  getOrderById: (id: number) =>
    api.get<ApiResponse<OrderResponse>>(`/client/marketplace/orders/${id}`).then(r => r.data.data),

  cancelOrder: (id: number) =>
    api.post<ApiResponse<OrderResponse>>(`/client/marketplace/orders/${id}/cancel`).then(r => r.data.data),
};
