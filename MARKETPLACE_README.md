# GuideGym - Marketplace Module

## Overview

The GuideGym Marketplace is a full e-commerce module integrated into the fitness coaching platform. It allows the admin to manage products, inventory, orders, payments, and shipments, while clients can browse products, place orders, and track their purchases.

---

## Features

### 1. Product Management (Admin)
- Create products with name, description, price, image, and category
- Update product details
- Activate / Deactivate products
- Delete products
- Link products to categories

### 2. Category Management (Admin)
- Create product/video categories
- Update category name and description
- Delete categories
- Categories shared between products and videos

### 3. Inventory Management (Admin)
- Track stock quantity per product
- Reserved quantity tracking (stock held during pending orders)
- Available quantity = `total quantity - reserved quantity`
- Low stock threshold alerts (default: 5 units)
- Update stock levels manually

### 4. Order Management

#### Client Side
- Browse active products
- Create orders with multiple items and shipping address
- View order history
- View order details (items, payment, shipment)
- Cancel pending orders

#### Admin Side
- View all orders with status filter
- View order details
- Update order status manually

#### Order Status Lifecycle
```
PENDING → CONFIRMED → PAID → PROCESSING → SHIPPED → DELIVERED
                                                    ↘ CANCELLED
```

### 5. Payment Processing (Admin)
- Process payments for orders
- Payment methods:
  - `CREDIT_CARD`
  - `CASH_ON_DELIVERY`
  - `BANK_TRANSFER`
- Payment statuses: `PENDING`, `COMPLETED`, `FAILED`, `REFUNDED`
- Transaction reference tracking
- Payment triggers order status update to `PAID`

### 6. Shipment Management (Admin)
- Create shipment with tracking number and carrier
- Update shipment status
- Shipment status progression:
  ```
  PREPARING → SHIPPED → IN_TRANSIT → DELIVERED
  ```
- Delivery confirmation triggers:
  - Inventory stock confirmed (reserved → deducted)
  - Order status updated to `DELIVERED`

### 7. Marketplace Statistics (Admin)
- Total orders count
- Orders by status breakdown
- Total revenue
- Payment summaries

---

## API Endpoints

### Client Marketplace (`/api/client/marketplace`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/client/marketplace/products` | Browse active products |
| POST | `/api/client/marketplace/orders` | Place a new order |
| GET | `/api/client/marketplace/orders` | Get my orders |
| GET | `/api/client/marketplace/orders/{id}` | Get order details |
| POST | `/api/client/marketplace/orders/{id}/cancel` | Cancel a pending order |

### Admin Marketplace (`/api/admin/marketplace`)

#### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/marketplace/orders` | List all orders (filter by status) |
| GET | `/api/admin/marketplace/orders/{id}` | Get order details |
| PUT | `/api/admin/marketplace/orders/{id}/status` | Update order status |

#### Payments
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/admin/marketplace/payments/process` | Process a payment |
| GET | `/api/admin/marketplace/payments` | List all payments |

#### Shipments
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/admin/marketplace/shipments` | Create a shipment |
| PUT | `/api/admin/marketplace/shipments/{id}` | Update shipment status |
| GET | `/api/admin/marketplace/shipments` | List all shipments |

#### Inventory
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/marketplace/inventory` | List all inventory |
| PUT | `/api/admin/marketplace/inventory/{productId}` | Update stock |
| GET | `/api/admin/marketplace/inventory/low-stock` | Get low stock alerts |

#### Statistics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/marketplace/stats` | Marketplace statistics |

### Products & Categories (Shared)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/products` | All products | Authenticated |
| GET | `/api/products/active` | Active products only | Authenticated |
| GET | `/api/products/{id}` | Product by ID | Authenticated |
| POST | `/api/admin/products` | Create product | Admin |
| PUT | `/api/admin/products/{id}` | Update product | Admin |
| DELETE | `/api/admin/products/{id}` | Delete product | Admin |
| GET | `/api/categories` | All categories | Authenticated |
| GET | `/api/categories/{id}` | Category by ID | Authenticated |
| POST | `/api/admin/categories` | Create category | Admin |
| PUT | `/api/admin/categories/{id}` | Update category | Admin |
| DELETE | `/api/admin/categories/{id}` | Delete category | Admin |

---

## Data Model

```
Product
├── Category (N:1)
├── Inventory (1:1)
│   ├── quantity
│   ├── reservedQuantity
│   └── lowStockThreshold
└── OrderItem (1:N)

Order
├── User (N:1)
├── OrderItems (1:N)
│   ├── Product (N:1)
│   ├── quantity
│   ├── unitPrice
│   └── totalPrice
├── Payment (1:1)
│   ├── amount
│   ├── paymentMethod
│   ├── status
│   └── transactionReference
└── Shipment (1:1)
    ├── trackingNumber
    ├── carrier
    ├── status
    ├── shippedAt
    └── deliveredAt
```

---

## Request / Response DTOs

### Create Order
```json
{
  "items": [
    { "productId": 1, "quantity": 2 },
    { "productId": 3, "quantity": 1 }
  ],
  "shippingAddress": "123 Rue Example, Casablanca",
  "notes": "Please deliver before 5pm"
}
```

### Process Payment
```json
{
  "orderId": 1,
  "paymentMethod": "CREDIT_CARD"
}
```

### Create Shipment
```json
{
  "orderId": 1,
  "trackingNumber": "TRK-123456789",
  "carrier": "DHL"
}
```

### Update Shipment
```json
{
  "status": "SHIPPED",
  "trackingNumber": "TRK-123456789"
}
```

### Update Inventory
```json
{
  "quantity": 100,
  "lowStockThreshold": 10
}
```

### Order Response
```json
{
  "success": true,
  "message": "Order created successfully",
  "data": {
    "id": 1,
    "status": "PENDING",
    "totalAmount": 250.00,
    "shippingAddress": "123 Rue Example, Casablanca",
    "notes": "Please deliver before 5pm",
    "items": [
      {
        "id": 1,
        "productName": "Whey Protein 2kg",
        "quantity": 2,
        "unitPrice": 100.00,
        "totalPrice": 200.00
      },
      {
        "id": 2,
        "productName": "Shaker Bottle",
        "quantity": 1,
        "unitPrice": 50.00,
        "totalPrice": 50.00
      }
    ],
    "payment": null,
    "shipment": null,
    "createdAt": "2026-03-31T10:00:00"
  }
}
```

---

## Enums

| Enum | Values |
|------|--------|
| OrderStatus | `PENDING`, `CONFIRMED`, `PAID`, `PROCESSING`, `SHIPPED`, `DELIVERED`, `CANCELLED` |
| PaymentMethod | `CREDIT_CARD`, `CASH_ON_DELIVERY`, `BANK_TRANSFER` |
| PaymentStatus | `PENDING`, `COMPLETED`, `FAILED`, `REFUNDED` |
| ShipmentStatus | `PREPARING`, `SHIPPED`, `IN_TRANSIT`, `DELIVERED` |

---

## Business Flows

### Order Placement Flow
```
1. Client selects products and quantities
2. Client submits order with shipping address
3. System validates product availability
4. InventoryService reserves stock for each item
5. Order created with status PENDING
6. Order response returned with total amount
```

### Payment Flow
```
1. Admin processes payment for an order
2. System validates order is in payable state
3. Payment created with COMPLETED status
4. Order status updated to PAID
5. Transaction reference generated
```

### Shipment & Delivery Flow
```
1. Admin creates shipment for a PAID order
2. Order status updated to SHIPPED
3. Admin updates shipment status as package moves
4. When shipment status = DELIVERED:
   → Inventory confirmed (reserved stock deducted)
   → Order status set to DELIVERED
```

### Order Cancellation Flow
```
1. Client requests cancellation of a PENDING order
2. System releases reserved stock back to inventory
3. Order status set to CANCELLED
```

### Inventory Logic
```
On order creation:   reservedQuantity += ordered quantity
On cancellation:     reservedQuantity -= ordered quantity
On delivery:         quantity -= ordered quantity, reservedQuantity -= ordered quantity
Available stock:     quantity - reservedQuantity
Low stock alert:     available stock <= lowStockThreshold
```

---

## Database Tables (Marketplace)

Created via `V3__marketplace_tables.sql`:

| Table | Description |
|-------|-------------|
| `inventory` | Stock tracking per product (1:1 with products) |
| `orders` | Customer orders with status and shipping info |
| `order_items` | Individual items within an order |
| `payments` | Payment records linked to orders |
| `shipments` | Shipment tracking linked to orders |

### Indexes
```
idx_orders_user, idx_orders_status
idx_order_items_order
idx_payments_order, idx_payments_status
idx_shipments_order, idx_shipments_status
idx_inventory_product
```
