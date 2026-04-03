You are a **senior UI/UX designer and product designer** متخصص في e-commerce و SaaS platforms.

Your task is to design and improve the **UI/UX of the GuideGym Marketplace module** based on an existing backend system.

⚠️ IMPORTANT:

* Do NOT redesign from scratch blindly
* Respect the existing backend logic, flows, and constraints
* Your design must be **realistic, implementable, and aligned with backend behavior**
* Focus on **clarity, trust, and conversion**

---

## 🧩 Context

GuideGym Marketplace is part of a **fitness coaching platform**.

Users:

* **Clients** → browse products, order, track
* **Admins** → manage products, orders, payments, shipments, inventory

Main backend modules:

* Products
* Categories
* Inventory (quantity, reservedQuantity, lowStockThreshold)
* Orders (with lifecycle)
* Payments
* Shipments

---

## 🚨 Problems to solve (VERY IMPORTANT)

Design must address these backend realities:

1. **Concurrency / stock limitation**

    * Prevent overselling confusion
    * Show real-time availability
    * Handle "last items in stock"

2. **Payment complexity**

    * Payment can fail
    * Payment can be pending
    * Multiple payment methods

3. **Order lifecycle complexity**

    * Multiple statuses (PENDING → DELIVERED)
    * Users need clarity at every step

4. **Reservation timeout**

    * Stock is temporarily reserved
    * Must communicate urgency to user

5. **Real-world scenarios**

    * Refunds
    * Cancelled orders
    * Partial shipments
    * Failed deliveries

6. **Inventory visibility**

    * Admin needs full control
    * Client needs simple, clear info

---

## 🎯 What you need to design

### 1. Client-side UX

#### 🛍 Product Listing Page

* Grid layout with:

    * image
    * price
    * stock indicator (e.g., “Only 3 left”)
* Filters (category, price)
* “Low stock urgency” UI

#### 📦 Product Detail Page

* Clear:

    * availability
    * price
    * description
* Quantity selector with validation
* Disabled CTA if out of stock
* Real-time feedback (stock changes)

---

#### 🛒 Checkout Flow (CRITICAL)

Design a **step-by-step flow**:

1. Cart review
2. Shipping address
3. Payment selection
4. Confirmation

Include:

* Stock validation messages
* Reservation timer (e.g., “Reserved for 10 minutes”)
* Payment failure UI
* Retry payment UX
* Clear total price

---

#### 📊 Order Tracking Page

Design timeline view:

* PENDING
* PAID
* PROCESSING
* SHIPPED
* DELIVERED

Include:

* Shipment tracking info
* Payment status
* Cancel button (only when allowed)
* Refund status if applicable

---

#### ❌ Error & Edge States

Design UX for:

* Out of stock after adding to cart
* Payment failure
* Order cancelled
* Delayed shipment
* Partial delivery

---

### 2. Admin-side UX

#### 📦 Dashboard

* KPIs:

    * total orders
    * revenue
    * low stock alerts

---

#### 🛍 Product Management

* Create/edit product form
* Toggle active/inactive
* Category assignment

---

#### 📊 Inventory Management (VERY IMPORTANT)

Design:

* Table with:

    * product
    * total quantity
    * reserved quantity
    * available stock
* Highlight:

    * low stock
    * out of stock
* Quick edit stock
* Stock movement history (optional but recommended)

---

#### 📑 Order Management

* List with filters (status)
* Order detail page:

    * items
    * payment info
    * shipment info
* Status update controls (with validation)

---

#### 💳 Payment Management

* Payment list
* Status indicators:

    * pending
    * completed
    * failed
    * refunded
* Manual retry / mark as paid

---

#### 🚚 Shipment Management

* Create shipment
* Tracking number input
* Status update UI
* Timeline view

---

### 3. UX rules to follow

* Always show **system state clearly**
* Avoid hidden logic
* Prevent user confusion about:

    * stock
    * payment
    * delivery
* Use:

    * badges
    * color coding
    * status labels
* Provide **feedback for every action**

---

### 4. Deliverables

Provide:

#### ✅ UX Flows

* Checkout flow
* Order lifecycle UX
* Admin order management flow

#### ✅ UI Components

* Product card
* Stock indicator
* Status badge system
* Timeline component
* Payment status UI

#### ✅ Design System Suggestions

* Colors for statuses:

    * success
    * warning
    * error
* Typography
* Buttons (primary, secondary, disabled)

#### ✅ Edge Case UX

Explain how UI handles:

* stock conflicts
* payment failure
* reservation expiration
* refund

---

### 5. Advanced UX Improvements

Suggest:

* real-time updates (WebSocket or polling UX)
* notifications (email + in-app)
* trust indicators (secure payment, delivery ETA)
* conversion optimization tips

---

## ⚡ Output Style

* Structured and clean
* Practical (ready for developers)
* Include UI behavior descriptions
* Include UX reasoning (why this improves experience)
* Avoid generic answers — be specific

---

Now design a **complete, production-ready UI/UX system for GuideGym Marketplace** that aligns perfectly with the backend logic and solves all real-world problems described above.