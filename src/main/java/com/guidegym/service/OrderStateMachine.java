package com.guidegym.service;

import com.guidegym.entity.Order;
import com.guidegym.entity.OrderStatus;
import com.guidegym.entity.OrderStatusHistory;
import com.guidegym.exception.BadRequestException;
import com.guidegym.repository.OrderRepository;
import com.guidegym.repository.OrderStatusHistoryRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class OrderStateMachine {

    private final OrderRepository orderRepository;
    private final OrderStatusHistoryRepository statusHistoryRepository;

    public Order transition(Order order, OrderStatus targetStatus, String changedBy, String reason) {
        OrderStatus currentStatus = order.getStatus();

        if (currentStatus == targetStatus) {
            log.warn("Order {} is already in status {}", order.getId(), targetStatus);
            return order;
        }

        if (!currentStatus.canTransitionTo(targetStatus)) {
            throw new BadRequestException(
                    String.format("Invalid order status transition: %s -> %s for order %d",
                            currentStatus, targetStatus, order.getId()));
        }

        order.setStatus(targetStatus);
        order = orderRepository.save(order);

        OrderStatusHistory history = OrderStatusHistory.builder()
                .order(order)
                .fromStatus(currentStatus)
                .toStatus(targetStatus)
                .changedBy(changedBy)
                .reason(reason)
                .build();
        statusHistoryRepository.save(history);

        log.info("Order {} transitioned from {} to {} by {}", order.getId(), currentStatus, targetStatus, changedBy);

        return order;
    }

    public void validateTransition(OrderStatus from, OrderStatus to) {
        if (!from.canTransitionTo(to)) {
            throw new BadRequestException(
                    String.format("Invalid order status transition: %s -> %s", from, to));
        }
    }
}