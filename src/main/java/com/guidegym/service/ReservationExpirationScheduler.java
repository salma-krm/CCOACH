package com.guidegym.service;

import com.guidegym.entity.Order;
import com.guidegym.entity.OrderItem;
import com.guidegym.entity.OrderStatus;
import com.guidegym.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class ReservationExpirationScheduler {

    private final OrderRepository orderRepository;
    private final InventoryService inventoryService;
    private final OrderStateMachine orderStateMachine;

    /**
     * Runs every 5 minutes to find and cancel expired pending orders.
     * Releases reserved stock back to available pool.
     */
    @Scheduled(fixedDelayString = "${app.marketplace.reservation-check-interval-ms:300000}")
    @Transactional
    public void expireStaleReservations() {
        List<Order> expiredOrders = orderRepository.findExpiredReservations(
                OrderStatus.PENDING, LocalDateTime.now());

        if (expiredOrders.isEmpty()) {
            return;
        }

        log.info("Found {} expired order reservations to process", expiredOrders.size());

        for (Order order : expiredOrders) {
            try {
                // Release reserved stock
                for (OrderItem item : order.getItems()) {
                    inventoryService.releaseStock(
                            item.getProduct().getId(),
                            item.getQuantity(),
                            order.getId(),
                            "Reservation expired"
                    );
                }

                orderStateMachine.transition(order, OrderStatus.CANCELLED, "SCHEDULER",
                        "Reservation expired after timeout");

                log.info("Expired order {} cancelled and stock released", order.getId());
            } catch (Exception e) {
                log.error("Failed to expire order {}: {}", order.getId(), e.getMessage(), e);
            }
        }
    }
}