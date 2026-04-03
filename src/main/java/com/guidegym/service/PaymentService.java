package com.guidegym.service;

import com.guidegym.dto.request.ProcessPaymentRequest;
import com.guidegym.dto.response.PaymentResponse;
import com.guidegym.entity.*;
import com.guidegym.exception.BadRequestException;
import com.guidegym.exception.ResourceNotFoundException;
import com.guidegym.repository.OrderRepository;
import com.guidegym.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;
    private final OrderLifecycleService orderLifecycleService;
    private final InventoryService inventoryService;

    @Transactional
    public PaymentResponse processPayment(ProcessPaymentRequest request) {
        // Idempotency: return existing payment if same key
        if (request.getIdempotencyKey() != null) {
            var existing = paymentRepository.findByIdempotencyKey(request.getIdempotencyKey());
            if (existing.isPresent()) {
                log.info("Duplicate payment request detected for idempotency key: {}", request.getIdempotencyKey());
                return mapToResponse(existing.get());
            }
        }

        Order order = orderRepository.findById(request.getOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + request.getOrderId()));

        if (order.getStatus() != OrderStatus.PENDING && order.getStatus() != OrderStatus.CONFIRMED) {
            throw new BadRequestException("Order is not in a payable state. Current status: " + order.getStatus());
        }

        // Check if a completed payment already exists
        if (order.getPayment() != null && order.getPayment().getStatus() == PaymentStatus.COMPLETED) {
            throw new BadRequestException("Payment already completed for this order");
        }

        String transactionRef = "TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        Payment payment = Payment.builder()
                .order(order)
                .amount(order.getTotalAmount())
                .paymentMethod(request.getPaymentMethod())
                .status(PaymentStatus.COMPLETED)
                .transactionReference(transactionRef)
                .idempotencyKey(request.getIdempotencyKey())
                .build();

        payment = paymentRepository.save(payment);

        // Clear reservation expiry since payment is done
        order.setReservationExpiresAt(null);
        orderRepository.save(order);

        // Update order status
        orderLifecycleService.onPaymentCompleted(order.getId());

        log.info("Payment {} completed for order {} with ref {}", payment.getId(), order.getId(), transactionRef);

        return mapToResponse(payment);
    }

    /**
     * Handle payment failure: release reserved stock and update order.
     */
    @Transactional
    public PaymentResponse failPayment(Long orderId, String failureReason) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));

        Payment payment = order.getPayment();
        if (payment == null) {
            // Create a failed payment record
            payment = Payment.builder()
                    .order(order)
                    .amount(order.getTotalAmount())
                    .paymentMethod(PaymentMethod.CREDIT_CARD)
                    .status(PaymentStatus.FAILED)
                    .failureReason(failureReason)
                    .transactionReference("FAILED-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                    .build();
        } else {
            payment.setStatus(PaymentStatus.FAILED);
            payment.setFailureReason(failureReason);
        }
        payment = paymentRepository.save(payment);

        // Release reserved stock
        for (OrderItem item : order.getItems()) {
            inventoryService.releaseStock(item.getProduct().getId(), item.getQuantity(),
                    order.getId(), "Payment failed: " + failureReason);
        }

        // Cancel the order
        orderLifecycleService.onPaymentFailed(order.getId());

        log.warn("Payment failed for order {}: {}", orderId, failureReason);

        return mapToResponse(payment);
    }

    @Transactional(readOnly = true)
    public PaymentResponse getPaymentByOrderId(Long orderId) {
        Payment payment = paymentRepository.findByOrderId(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found for order: " + orderId));
        return mapToResponse(payment);
    }

    @Transactional(readOnly = true)
    public List<PaymentResponse> getAllPayments() {
        return paymentRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt")).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    private PaymentResponse mapToResponse(Payment payment) {
        return PaymentResponse.builder()
                .id(payment.getId())
                .orderId(payment.getOrder().getId())
                .amount(payment.getAmount())
                .paymentMethod(payment.getPaymentMethod().name())
                .status(payment.getStatus().name())
                .transactionReference(payment.getTransactionReference())
                .failureReason(payment.getFailureReason())
                .createdAt(payment.getCreatedAt())
                .build();
    }
}
