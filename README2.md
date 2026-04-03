You are a senior backend architect and senior software engineer.

I already have a backend module called **GuideGym Marketplace**.
Your task is to **upgrade and correct the backend design** while **respecting the current implementation structure, naming, and module organization as much as possible**.

## Context

The current marketplace module already contains these domains and concepts:

* Product Management
* Category Management
* Inventory Management
* Orders
* Payments
* Shipments
* Marketplace statistics

Existing entities / tables:

* `products`
* `categories`
* `inventory`
* `orders`
* `order_items`
* `payments`
* `shipments`

Current structure includes:

* Client endpoints under `/api/client/marketplace`
* Admin endpoints under `/api/admin/marketplace`
* Shared product/category endpoints
* Existing enums for:

    * `OrderStatus`
    * `PaymentMethod`
    * `PaymentStatus`
    * `ShipmentStatus`

Current inventory logic:

* `quantity`
* `reservedQuantity`
* `lowStockThreshold`
* available stock = `quantity - reservedQuantity`

Current basic flows already exist for:

* order placement
* payment processing
* shipment creation/update
* cancellation
* low stock alerts

## Important instruction

Do **not** redesign everything from scratch.
Do **not** break my existing structure unless absolutely necessary.
Instead, **improve it in a production-ready way** and keep it aligned with my current architecture and naming conventions.

Your solution must stay **backend-focused** and should be realistic for a professional implementation.

---

## Main problems to fix

You must improve the design to correctly handle these issues:

1. **Concurrency / overselling risk**

    * Prevent two users from buying the same stock at the same time
    * Define safe reservation logic
    * Explain how to implement stock locking / transactional protection
    * Suggest DB-level and service-level protections
    * Respect the existing `inventory` table and `reservedQuantity` approach if possible

2. **Incomplete payment handling**

    * Support proper payment lifecycle:

        * pending
        * authorized
        * completed
        * failed
        * cancelled
        * refunded
        * partially refunded if needed
    * Explain how payment failures affect order and reserved stock
    * Add retry / idempotency considerations
    * Keep compatibility with existing payment processing structure where possible

3. **Weak order state management**

    * Define strict allowed transitions for `OrderStatus`
    * Prevent invalid status jumps
    * Explain which transitions are manual, automatic, or event-driven
    * Respect my current order lifecycle but improve it properly

4. **No reservation timeout**

    * Add reservation expiration logic for pending unpaid orders
    * Define timeout behavior and release of reserved stock
    * Suggest background job / scheduler strategy
    * Keep it aligned with current inventory reservation model

5. **Limited real-world scenarios**

    * Add support for:

        * refunds
        * partial refunds
        * payment failure rollback
        * shipment failure
        * partial shipment if possible
        * return / cancellation edge cases
    * If partial shipment requires extending my current design, do it minimally and explain it clearly

6. **Improve inventory management**

    * Expand backend inventory handling professionally
    * Include:

        * stock reservation
        * stock release
        * stock deduction on delivery or shipment
        * stock adjustment history / stock movement log
        * low stock alerts
        * out-of-stock handling
        * inventory consistency rules
    * Respect the existing `inventory` table but propose minimal required extensions if needed

---

## What I want from you

Produce a **complete backend improvement proposal** with these sections:

### 1. Architecture improvement summary

Explain what changes should be made while preserving the current structure.

### 2. Updated domain rules

Clearly define business rules for:

* orders
* payments
* shipments
* inventory
* refunds
* cancellations

### 3. Safe order lifecycle

Give a strict lifecycle for orders with valid transitions only.

### 4. Safe payment lifecycle

Give a strict lifecycle for payments with rules and failure handling.

### 5. Inventory protection strategy

Explain exactly how to prevent overselling:

* transaction boundaries
* locking strategy
* atomic updates
* optimistic/pessimistic locking
* recommended approach for my structure

### 6. Reservation timeout design

Explain how stock reservations expire and how the system restores stock safely.

### 7. Real-world scenario handling

Cover cases like:

* payment failed after reservation
* cancelled paid order
* refund after delivery
* shipment lost
* partial shipment
* duplicate payment request
* repeated webhook / callback
* admin manual correction

### 8. Proposed minimal database changes

Only propose necessary additions, such as:

* reservation expiration field
* order status history
* payment transaction log
* inventory movement table
* refund table if needed
* shipment item split table if needed

Keep schema changes minimal and compatible with current tables.

### 9. Updated API recommendations

Suggest minimal endpoint additions or adjustments while preserving my current routing style.

### 10. Service-layer design

Recommend backend services/classes such as:

* `InventoryService`
* `OrderService`
* `PaymentService`
* `ShipmentService`
* `RefundService`
* `OrderStateMachine` or equivalent

### 11. Transaction and locking pseudocode

Give backend pseudocode for:

* placing an order safely
* reserving stock safely
* payment success/failure handling
* reservation expiration job
* cancellation with stock release
* refund processing

### 12. Implementation roadmap

Give a step-by-step plan to upgrade the existing backend incrementally without breaking the current implementation.

---

## Output style requirements

* Be highly structured
* Be practical and production-oriented
* Stay backend-only
* Respect my existing implementation structure
* Prefer minimal, smart improvements over full redesign
* When suggesting new tables or fields, explain why each one is necessary
* When suggesting state changes, make them explicit in transition tables
* Include examples where useful
* Include warnings about edge cases and consistency problems

## Extra requirement

At the end, provide:

1. **A final improved state transition table**

    * for orders
    * for payments
    * for shipments

2. **A final recommended inventory flow**

    * reserve
    * confirm
    * release
    * deduct
    * adjust
    * refund/restock if applicable

3. **A list of concrete backend tasks**
   that a developer can implement directly.

Now generate the full production-ready backend improvement proposal for my GuideGym Marketplace module.