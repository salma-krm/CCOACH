-- =============================================
-- V4: Marketplace Production Upgrade
-- =============================================

-- 1. Add reservation expiry and idempotency to orders
ALTER TABLE orders ADD COLUMN reservation_expires_at TIMESTAMP;
ALTER TABLE orders ADD COLUMN idempotency_key VARCHAR(255);
CREATE UNIQUE INDEX idx_orders_idempotency_key ON orders(idempotency_key) WHERE idempotency_key IS NOT NULL;
CREATE INDEX idx_orders_reservation_expires ON orders(reservation_expires_at) WHERE status = 'PENDING';

-- 2. Add idempotency and failure tracking to payments
ALTER TABLE payments ADD COLUMN idempotency_key VARCHAR(255);
ALTER TABLE payments ADD COLUMN failure_reason VARCHAR(500);
CREATE UNIQUE INDEX idx_payments_idempotency_key ON payments(idempotency_key) WHERE idempotency_key IS NOT NULL;

-- 3. Add optimistic locking version to inventory
ALTER TABLE inventory ADD COLUMN version INTEGER NOT NULL DEFAULT 0;

-- 4. Order status history table
CREATE TABLE order_status_history (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    from_status VARCHAR(30),
    to_status VARCHAR(30) NOT NULL,
    changed_by VARCHAR(255),
    reason VARCHAR(500),
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_order_status_history_order ON order_status_history(order_id);

-- 5. Inventory movements table (stock audit log)
CREATE TABLE inventory_movements (
    id BIGSERIAL PRIMARY KEY,
    product_id BIGINT NOT NULL REFERENCES products(id),
    movement_type VARCHAR(30) NOT NULL,
    quantity INTEGER NOT NULL,
    reference_id BIGINT,
    reference_type VARCHAR(30),
    reason VARCHAR(500),
    quantity_before INTEGER NOT NULL,
    quantity_after INTEGER NOT NULL,
    reserved_before INTEGER NOT NULL,
    reserved_after INTEGER NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_inventory_movements_product ON inventory_movements(product_id);
CREATE INDEX idx_inventory_movements_type ON inventory_movements(movement_type);
CREATE INDEX idx_inventory_movements_reference ON inventory_movements(reference_id, reference_type);

-- 6. Refunds table
CREATE TABLE refunds (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT NOT NULL REFERENCES orders(id),
    payment_id BIGINT NOT NULL REFERENCES payments(id),
    amount NUMERIC(10,2) NOT NULL,
    refund_type VARCHAR(20) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    reason VARCHAR(500),
    transaction_reference VARCHAR(255),
    processed_by VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_refunds_order ON refunds(order_id);
CREATE INDEX idx_refunds_payment ON refunds(payment_id);
CREATE INDEX idx_refunds_status ON refunds(status);
