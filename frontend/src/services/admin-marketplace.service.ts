import api from '@/lib/axios';
import type { ApiResponse } from '@/types';
import type {
  OrderResponse,
  PaymentResponse,
  ShipmentResponse,
  InventoryResponse,
  MarketplaceStatsResponse,
  UpdateOrderStatusRequest,
  ProcessPaymentRequest,
  CreateShipmentRequest,
  UpdateShipmentRequest,
  UpdateInventoryRequest,
  OrderStatus,
  OrderStatusHistoryResponse,
  RefundRequest,
  RefundResponse,
  InventoryMovementResponse,
} from '@/types/marketplace';

export const adminMarketplaceService = {
  // Orders
  getAllOrders: (status?: OrderStatus) =>
    api.get<ApiResponse<OrderResponse[]>>('/admin/marketplace/orders', { params: { status } }).then(r => r.data.data),

  getOrderById: (id: number) =>
    api.get<ApiResponse<OrderResponse>>(`/admin/marketplace/orders/${id}`).then(r => r.data.data),

  updateOrderStatus: (id: number, data: UpdateOrderStatusRequest) =>
    api.put<ApiResponse<OrderResponse>>(`/admin/marketplace/orders/${id}/status`, data).then(r => r.data.data),

  getOrderHistory: (id: number) =>
    api.get<ApiResponse<OrderStatusHistoryResponse[]>>(`/admin/marketplace/orders/${id}/history`).then(r => r.data.data),

  // Payments
  processPayment: (data: ProcessPaymentRequest) =>
    api.post<ApiResponse<PaymentResponse>>('/admin/marketplace/payments/process', data).then(r => r.data.data),

  failPayment: (orderId: number, reason?: string) =>
    api.post<ApiResponse<PaymentResponse>>(`/admin/marketplace/payments/${orderId}/fail`, null, { params: { reason } }).then(r => r.data.data),

  getPayments: () =>
    api.get<ApiResponse<PaymentResponse[]>>('/admin/marketplace/payments').then(r => r.data.data),

  // Refunds
  processRefund: (data: RefundRequest) =>
    api.post<ApiResponse<RefundResponse>>('/admin/marketplace/refunds', data).then(r => r.data.data),

  getAllRefunds: () =>
    api.get<ApiResponse<RefundResponse[]>>('/admin/marketplace/refunds').then(r => r.data.data),

  getRefundsByOrderId: (orderId: number) =>
    api.get<ApiResponse<RefundResponse[]>>(`/admin/marketplace/refunds/order/${orderId}`).then(r => r.data.data),

  getRefundById: (id: number) =>
    api.get<ApiResponse<RefundResponse>>(`/admin/marketplace/refunds/${id}`).then(r => r.data.data),

  // Shipments
  createShipment: (data: CreateShipmentRequest) =>
    api.post<ApiResponse<ShipmentResponse>>('/admin/marketplace/shipments', data).then(r => r.data.data),

  updateShipment: (id: number, data: UpdateShipmentRequest) =>
    api.put<ApiResponse<ShipmentResponse>>(`/admin/marketplace/shipments/${id}`, data).then(r => r.data.data),

  getShipments: () =>
    api.get<ApiResponse<ShipmentResponse[]>>('/admin/marketplace/shipments').then(r => r.data.data),

  // Inventory
  getInventory: () =>
    api.get<ApiResponse<InventoryResponse[]>>('/admin/marketplace/inventory').then(r => r.data.data),

  updateInventory: (productId: number, data: UpdateInventoryRequest) =>
    api.put<ApiResponse<InventoryResponse>>(`/admin/marketplace/inventory/${productId}`, data).then(r => r.data.data),

  getLowStock: () =>
    api.get<ApiResponse<InventoryResponse[]>>('/admin/marketplace/inventory/low-stock').then(r => r.data.data),

  getInventoryMovements: (productId: number) =>
    api.get<ApiResponse<InventoryMovementResponse[]>>(`/admin/marketplace/inventory/${productId}/movements`).then(r => r.data.data),

  // Stats
  getStats: () =>
    api.get<ApiResponse<MarketplaceStatsResponse>>('/admin/marketplace/stats').then(r => r.data.data),
};