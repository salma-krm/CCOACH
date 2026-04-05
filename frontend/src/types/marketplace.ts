// Marketplace Types

export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED' | 'REFUNDED' | 'PARTIALLY_REFUNDED';
export type PaymentStatus = 'PENDING' | 'AUTHORIZED' | 'COMPLETED' | 'FAILED' | 'CANCELLED' | 'REFUNDED' | 'PARTIALLY_REFUNDED';
export type PaymentMethod = 'CREDIT_CARD' | 'CASH_ON_DELIVERY' | 'BANK_TRANSFER';
export type ShipmentStatus = 'PREPARING' | 'SHIPPED' | 'IN_TRANSIT' | 'DELIVERED' | 'LOST' | 'RETURNED';
export type RefundType = 'FULL' | 'PARTIAL';
export type RefundStatus = 'PENDING' | 'COMPLETED' | 'FAILED';
export type MovementType = 'RESERVATION' | 'RELEASE' | 'CONFIRM_DEDUCTION' | 'MANUAL_ADJUSTMENT' | 'RESTOCK_REFUND' | 'INITIAL_STOCK';

// Request DTOs
export interface OrderItemRequest {
  productId: number;
  quantity: number;
}

export interface CreateOrderRequest {
  items: OrderItemRequest[];
  shippingAddress: string;
  notes?: string;
  idempotencyKey?: string;
  paymentMethod: PaymentMethod;
}

export interface UpdateOrderStatusRequest {
  status: OrderStatus;
}

export interface ProcessPaymentRequest {
  orderId: number;
  paymentMethod: PaymentMethod;
  idempotencyKey?: string;
}

export interface StripeCheckoutSessionResponse {
  orderId: number;
  sessionId: string;
  checkoutUrl: string;
}

export interface CreateShipmentRequest {
  orderId: number;
  trackingNumber?: string;
  carrier?: string;
}

export interface UpdateShipmentRequest {
  status: ShipmentStatus;
  trackingNumber?: string;
}

export interface UpdateInventoryRequest {
  quantity: number;
  lowStockThreshold?: number;
}

export interface RefundRequest {
  orderId: number;
  amount: number;
  reason?: string;
  restockItems: boolean;
  processedBy?: string;
}

// Response DTOs
export interface OrderItemResponse {
  id: number;
  productId: number;
  productName: string;
  productImageUrl?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface PaymentResponse {
  id: number;
  orderId: number;
  amount: number;
  paymentMethod: string;
  status: string;
  transactionReference?: string;
  failureReason?: string;
  createdAt: string;
}

export interface ShipmentResponse {
  id: number;
  orderId: number;
  trackingNumber?: string;
  carrier?: string;
  status: string;
  shippedAt?: string;
  deliveredAt?: string;
  createdAt: string;
  customerName?: string;
  orderStatus?: string;
  orderAmount?: number;
  shippingAddress?: string;
}

export interface OrderResponse {
  id: number;
  userId: number;
  userName: string;
  status: string;
  totalAmount: number;
  shippingAddress?: string;
  notes?: string;
  reservationExpiresAt?: string;
  items: OrderItemResponse[];
  payment?: PaymentResponse;
  shipment?: ShipmentResponse;
  createdAt: string;
}

export interface InventoryResponse {
  id: number;
  productId: number;
  productName: string;
  productImageUrl?: string;
  quantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  lowStockThreshold: number;
  lowStock: boolean;
}

export interface MarketplaceStatsResponse {
  totalOrders: number;
  pendingOrders: number;
  totalRevenue: number;
  lowStockProducts: number;
}

export interface OrderStatusHistoryResponse {
  id: number;
  orderId: number;
  fromStatus?: string;
  toStatus: string;
  changedBy?: string;
  reason?: string;
  createdAt: string;
}

export interface InventoryMovementResponse {
  id: number;
  productId: number;
  productName: string;
  movementType: string;
  quantity: number;
  referenceId?: number;
  referenceType?: string;
  reason?: string;
  quantityBefore: number;
  quantityAfter: number;
  reservedBefore: number;
  reservedAfter: number;
  createdAt: string;
}

export interface RefundResponse {
  id: number;
  orderId: number;
  paymentId: number;
  amount: number;
  refundType: string;
  status: string;
  reason?: string;
  transactionReference?: string;
  processedBy?: string;
  createdAt: string;
}

// Cart (client-side)
export interface CartItem {
  productId: number;
  name: string;
  price: number;
  imageUrl?: string;
  quantity: number;
}
