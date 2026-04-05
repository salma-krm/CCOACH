package com.guidegym.service;

import com.guidegym.entity.Order;
import com.guidegym.entity.OrderItem;
import com.guidegym.entity.OrderStatus;
import com.guidegym.exception.ResourceNotFoundException;
import com.guidegym.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class OrderLifecycleService {

    private final OrderRepository orderRepository;
    private final InventoryService inventoryService;
    private final OrderStateMachine orderStateMachine;

    @Transactional
    public void onShipmentCreated(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));

        // Transition to CONFIRMED when shipment is created
        OrderStatus current = order.getStatus();
        if (current == OrderStatus.PENDING) {
            orderStateMachine.transition(order, OrderStatus.CONFIRMED, "SYSTEM", "Shipment created, order confirmed");
        }
        // If CONFIRMED or PROCESSING, no additional transition needed
        log.info("Shipment created for order {} (status: {})", orderId, current);
    }

    @Transactional
    public void onShipmentShipped(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));

        OrderStatus current = order.getStatus();
        // Handle transition to SHIPPED from any valid state
        if (current == OrderStatus.CONFIRMED || current == OrderStatus.PROCESSING) {
            orderStateMachine.transition(order, OrderStatus.SHIPPED, "SYSTEM", "Shipment shipped");
        } else if (current == OrderStatus.PENDING) {
            // Edge case: shipment shipped before order was confirmed
            order = orderStateMachine.transition(order, OrderStatus.CONFIRMED, "SYSTEM", "Auto-confirmed on shipping");
            orderStateMachine.transition(order, OrderStatus.SHIPPED, "SYSTEM", "Shipment shipped");
        }
        log.info("Shipment shipped for order {} (was: {})", orderId, current);
    }

    @Transactional
    public void onShipmentDelivered(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));

        // Confirm inventory deductions
        for (OrderItem item : order.getItems()) {
            inventoryService.confirmStock(item.getProduct().getId(), item.getQuantity(), order.getId());
        }

        orderStateMachine.transition(order, OrderStatus.DELIVERED, "SYSTEM", "Shipment delivered");
    }

    @Transactional
    public void onShipmentLost(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));

        log.warn("Shipment lost for order {}. Releasing reserved stock.", orderId);


        for (OrderItem item : order.getItems()) {
            inventoryService.releaseStock(item.getProduct().getId(), item.getQuantity(),
                    order.getId(), "Shipment lost");
        }
    }
}
