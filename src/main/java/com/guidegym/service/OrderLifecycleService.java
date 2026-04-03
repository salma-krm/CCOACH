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
    public void onPaymentCompleted(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));
        orderStateMachine.transition(order, OrderStatus.PAID, "SYSTEM", "Payment completed");
    }

    @Transactional
    public void onPaymentFailed(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));
        orderStateMachine.transition(order, OrderStatus.CANCELLED, "SYSTEM", "Payment failed");
    }

    @Transactional
    public void onShipmentCreated(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));

        // Transition to PROCESSING first if PAID, then can go to SHIPPED when actually shipped
        if (order.getStatus() == OrderStatus.PAID) {
            orderStateMachine.transition(order, OrderStatus.PROCESSING, "SYSTEM", "Shipment created, preparing");
        }
    }

    @Transactional
    public void onShipmentShipped(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));
        orderStateMachine.transition(order, OrderStatus.SHIPPED, "SYSTEM", "Shipment shipped");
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

        // Release reserved stock since shipment is lost
        for (OrderItem item : order.getItems()) {
            inventoryService.releaseStock(item.getProduct().getId(), item.getQuantity(),
                    order.getId(), "Shipment lost");
        }
    }
}
