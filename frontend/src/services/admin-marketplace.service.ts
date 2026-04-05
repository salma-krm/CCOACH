import api from '@/lib/axios';
import type { ApiResponse } from '@/types';
import type {
  OrderResponse,
  ShipmentResponse,
  InventoryResponse,
  MarketplaceStatsResponse,
  CreateShipmentRequest,
  UpdateShipmentRequest,
  UpdateInventoryRequest,
  OrderStatus,
  OrderStatusHistoryResponse,
  InventoryMovementResponse,
} from '@/types/marketplace';

export const adminMarketplaceService = {
  // Orders
  getAllOrders: (status?: OrderStatus) =>
    api.get<ApiResponse<OrderResponse[]>>('/admin/marketplace/orders', { params: { status } }).then(r => r.data.data),

  getOrderById: (id: number) =>
    api.get<ApiResponse<OrderResponse>>(`/admin/marketplace/orders/${id}`).then(r => r.data.data),

  getOrderHistory: (id: number) =>
    api.get<ApiResponse<OrderStatusHistoryResponse[]>>(`/admin/marketplace/orders/${id}/history`).then(r => r.data.data),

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
