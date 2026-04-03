package com.guidegym.service;

import com.guidegym.dto.request.UpdateInventoryRequest;
import com.guidegym.dto.response.InventoryMovementResponse;
import com.guidegym.dto.response.InventoryResponse;
import com.guidegym.entity.*;
import com.guidegym.exception.BadRequestException;
import com.guidegym.exception.ResourceNotFoundException;
import com.guidegym.repository.InventoryMovementRepository;
import com.guidegym.repository.InventoryRepository;
import com.guidegym.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class InventoryService {

    private final InventoryRepository inventoryRepository;
    private final InventoryMovementRepository movementRepository;
    private final ProductRepository productRepository;

    @Transactional(readOnly = true)
    public List<InventoryResponse> getAll() {
        return inventoryRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public InventoryResponse getByProductId(Long productId) {
        Inventory inventory = inventoryRepository.findByProductId(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Inventory not found for product: " + productId));
        return mapToResponse(inventory);
    }

    @Transactional
    public InventoryResponse update(Long productId, UpdateInventoryRequest request) {
        Inventory inventory = inventoryRepository.findByProductIdForUpdate(productId)
                .orElseGet(() -> {
                    Product product = productRepository.findById(productId)
                            .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + productId));
                    Inventory newInv = new Inventory();
                    newInv.setProduct(product);
                    newInv.setQuantity(0);
                    newInv.setReservedQuantity(0);
                    newInv.setLowStockThreshold(5);
                    return newInv;
                });

        int qtyBefore = inventory.getQuantity();
        int reservedBefore = inventory.getReservedQuantity();

        inventory.setQuantity(request.getQuantity());
        if (request.getLowStockThreshold() != null) {
            inventory.setLowStockThreshold(request.getLowStockThreshold());
        }

        inventory = inventoryRepository.save(inventory);

        logMovement(inventory.getProduct(), MovementType.MANUAL_ADJUSTMENT,
                request.getQuantity() - qtyBefore, null, "ORDER",
                "Manual inventory adjustment",
                qtyBefore, inventory.getQuantity(), reservedBefore, inventory.getReservedQuantity());

        return mapToResponse(inventory);
    }

    /**
     * Reserve stock with pessimistic locking to prevent overselling.
     * Uses SELECT FOR UPDATE to lock the inventory row during the transaction.
     */
    @Transactional
    public void reserveStock(Long productId, int qty, Long orderId) {
        Inventory inventory = inventoryRepository.findByProductIdForUpdate(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Inventory not found for product: " + productId));

        if (inventory.getAvailableQuantity() < qty) {
            throw new BadRequestException("Insufficient stock for product: " + inventory.getProduct().getName()
                    + ". Available: " + inventory.getAvailableQuantity() + ", Requested: " + qty);
        }

        int reservedBefore = inventory.getReservedQuantity();
        inventory.setReservedQuantity(inventory.getReservedQuantity() + qty);
        inventoryRepository.save(inventory);

        logMovement(inventory.getProduct(), MovementType.RESERVATION, qty,
                orderId, "ORDER", "Stock reserved for order",
                inventory.getQuantity(), inventory.getQuantity(),
                reservedBefore, inventory.getReservedQuantity());
    }

    // Backward-compatible overload
    @Transactional
    public void reserveStock(Long productId, int qty) {
        reserveStock(productId, qty, null);
    }

    /**
     * Release reserved stock back to available pool.
     * Used on order cancellation or reservation expiry.
     */
    @Transactional
    public void releaseStock(Long productId, int qty, Long orderId, String reason) {
        Inventory inventory = inventoryRepository.findByProductIdForUpdate(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Inventory not found for product: " + productId));

        int reservedBefore = inventory.getReservedQuantity();
        inventory.setReservedQuantity(Math.max(0, inventory.getReservedQuantity() - qty));
        inventoryRepository.save(inventory);

        logMovement(inventory.getProduct(), MovementType.RELEASE, qty,
                orderId, "ORDER", reason != null ? reason : "Stock released",
                inventory.getQuantity(), inventory.getQuantity(),
                reservedBefore, inventory.getReservedQuantity());
    }

    // Backward-compatible overload
    @Transactional
    public void releaseStock(Long productId, int qty) {
        releaseStock(productId, qty, null, "Stock released");
    }

    /**
     * Confirm stock deduction on delivery.
     * Moves from reserved to actually consumed.
     */
    @Transactional
    public void confirmStock(Long productId, int qty, Long orderId) {
        Inventory inventory = inventoryRepository.findByProductIdForUpdate(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Inventory not found for product: " + productId));

        int qtyBefore = inventory.getQuantity();
        int reservedBefore = inventory.getReservedQuantity();

        inventory.setReservedQuantity(Math.max(0, inventory.getReservedQuantity() - qty));
        inventory.setQuantity(Math.max(0, inventory.getQuantity() - qty));
        inventoryRepository.save(inventory);

        logMovement(inventory.getProduct(), MovementType.CONFIRM_DEDUCTION, qty,
                orderId, "ORDER", "Stock confirmed on delivery",
                qtyBefore, inventory.getQuantity(),
                reservedBefore, inventory.getReservedQuantity());
    }

    // Backward-compatible overload
    @Transactional
    public void confirmStock(Long productId, int qty) {
        confirmStock(productId, qty, null);
    }

    /**
     * Restock inventory from a refund (returned goods).
     */
    @Transactional
    public void restockFromRefund(Long productId, int qty, Long refundId) {
        Inventory inventory = inventoryRepository.findByProductIdForUpdate(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Inventory not found for product: " + productId));

        int qtyBefore = inventory.getQuantity();
        inventory.setQuantity(inventory.getQuantity() + qty);
        inventoryRepository.save(inventory);

        logMovement(inventory.getProduct(), MovementType.RESTOCK_REFUND, qty,
                refundId, "REFUND", "Restocked from refund",
                qtyBefore, inventory.getQuantity(),
                inventory.getReservedQuantity(), inventory.getReservedQuantity());
    }

    @Transactional(readOnly = true)
    public List<InventoryResponse> getLowStock() {
        return inventoryRepository.findAll().stream()
                .filter(Inventory::isLowStock)
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<InventoryMovementResponse> getMovementsByProductId(Long productId) {
        return movementRepository.findAllByProductIdOrderByCreatedAtDesc(productId).stream()
                .map(m -> InventoryMovementResponse.builder()
                        .id(m.getId())
                        .productId(m.getProduct().getId())
                        .productName(m.getProduct().getName())
                        .movementType(m.getMovementType().name())
                        .quantity(m.getQuantity())
                        .referenceId(m.getReferenceId())
                        .referenceType(m.getReferenceType())
                        .reason(m.getReason())
                        .quantityBefore(m.getQuantityBefore())
                        .quantityAfter(m.getQuantityAfter())
                        .reservedBefore(m.getReservedBefore())
                        .reservedAfter(m.getReservedAfter())
                        .createdAt(m.getCreatedAt())
                        .build())
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public long countLowStock() {
        return inventoryRepository.findAll().stream()
                .filter(Inventory::isLowStock)
                .count();
    }

    private void logMovement(Product product, MovementType type, int quantity,
                             Long referenceId, String referenceType, String reason,
                             int qtyBefore, int qtyAfter, int reservedBefore, int reservedAfter) {
        InventoryMovement movement = InventoryMovement.builder()
                .product(product)
                .movementType(type)
                .quantity(quantity)
                .referenceId(referenceId)
                .referenceType(referenceType)
                .reason(reason)
                .quantityBefore(qtyBefore)
                .quantityAfter(qtyAfter)
                .reservedBefore(reservedBefore)
                .reservedAfter(reservedAfter)
                .build();
        movementRepository.save(movement);

        log.debug("Inventory movement: {} qty={} product={} ref={}/{}",
                type, quantity, product.getId(), referenceType, referenceId);
    }

    private InventoryResponse mapToResponse(Inventory inventory) {
        return InventoryResponse.builder()
                .id(inventory.getId())
                .productId(inventory.getProduct().getId())
                .productName(inventory.getProduct().getName())
                .productImageUrl(inventory.getProduct().getImageUrl())
                .quantity(inventory.getQuantity())
                .reservedQuantity(inventory.getReservedQuantity())
                .availableQuantity(inventory.getAvailableQuantity())
                .lowStockThreshold(inventory.getLowStockThreshold())
                .lowStock(inventory.isLowStock())
                .build();
    }
}
