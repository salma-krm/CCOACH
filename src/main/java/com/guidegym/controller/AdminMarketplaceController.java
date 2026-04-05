package com.guidegym.controller;

import com.guidegym.dto.request.*;
import com.guidegym.dto.response.*;
import com.guidegym.entity.OrderStatus;
import com.guidegym.service.*;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/marketplace")
@RequiredArgsConstructor
@Tag(name = "Admin Marketplace")
public class AdminMarketplaceController {

    private final OrderService orderService;
    private final ShipmentService shipmentService;
    private final InventoryService inventoryService;

    // ==================== Orders ====================

    @GetMapping("/orders")
    public ResponseEntity<ApiResponse<List<OrderResponse>>> getAllOrders(
            @RequestParam(required = false) OrderStatus status) {
        List<OrderResponse> orders = orderService.getAllOrders(status);
        return ResponseEntity.ok(ApiResponse.success("Orders retrieved successfully", orders));
    }

    @GetMapping("/orders/{id}")
    public ResponseEntity<ApiResponse<OrderResponse>> getOrderById(@PathVariable Long id) {
        OrderResponse order = orderService.getOrderById(id);
        return ResponseEntity.ok(ApiResponse.success("Order retrieved successfully", order));
    }

    @GetMapping("/orders/{id}/history")
    public ResponseEntity<ApiResponse<List<OrderStatusHistoryResponse>>> getOrderHistory(@PathVariable Long id) {
        List<OrderStatusHistoryResponse> history = orderService.getOrderHistory(id);
        return ResponseEntity.ok(ApiResponse.success("Order history retrieved successfully", history));
    }

    // ==================== Shipments ====================

    @PostMapping("/shipments")
    public ResponseEntity<ApiResponse<ShipmentResponse>> createShipment(
            @Valid @RequestBody CreateShipmentRequest request) {
        ShipmentResponse shipment = shipmentService.createShipment(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Shipment created successfully", shipment));
    }

    @PutMapping("/shipments/{id}")
    public ResponseEntity<ApiResponse<ShipmentResponse>> updateShipment(
            @PathVariable Long id,
            @Valid @RequestBody UpdateShipmentRequest request) {
        ShipmentResponse shipment = shipmentService.updateShipment(id, request);
        return ResponseEntity.ok(ApiResponse.success("Shipment updated successfully", shipment));
    }

    @GetMapping("/shipments")
    public ResponseEntity<ApiResponse<List<ShipmentResponse>>> getAllShipments() {
        List<ShipmentResponse> shipments = shipmentService.getAllShipments();
        return ResponseEntity.ok(ApiResponse.success("Shipments retrieved successfully", shipments));
    }

    // ==================== Inventory ====================

    @GetMapping("/inventory")
    public ResponseEntity<ApiResponse<List<InventoryResponse>>> getAllInventory() {
        List<InventoryResponse> inventory = inventoryService.getAll();
        return ResponseEntity.ok(ApiResponse.success("Inventory retrieved successfully", inventory));
    }

    @PutMapping("/inventory/{productId}")
    public ResponseEntity<ApiResponse<InventoryResponse>> updateInventory(
            @PathVariable Long productId,
            @Valid @RequestBody UpdateInventoryRequest request) {
        InventoryResponse inventory = inventoryService.update(productId, request);
        return ResponseEntity.ok(ApiResponse.success("Inventory updated successfully", inventory));
    }

    @GetMapping("/inventory/low-stock")
    public ResponseEntity<ApiResponse<List<InventoryResponse>>> getLowStock() {
        List<InventoryResponse> lowStock = inventoryService.getLowStock();
        return ResponseEntity.ok(ApiResponse.success("Low stock items retrieved successfully", lowStock));
    }

    @GetMapping("/inventory/{productId}/movements")
    public ResponseEntity<ApiResponse<List<InventoryMovementResponse>>> getInventoryMovements(
            @PathVariable Long productId) {
        List<InventoryMovementResponse> movements = inventoryService.getMovementsByProductId(productId);
        return ResponseEntity.ok(ApiResponse.success("Inventory movements retrieved successfully", movements));
    }

    // ==================== Stats ====================

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<MarketplaceStatsResponse>> getStats() {
        MarketplaceStatsResponse stats = orderService.getStats();
        return ResponseEntity.ok(ApiResponse.success("Stats retrieved successfully", stats));
    }
}
