package com.guidegym.service;

import com.guidegym.dto.request.RefundRequest;
import com.guidegym.dto.response.RefundResponse;
import com.guidegym.entity.*;
import com.guidegym.exception.BadRequestException;
import com.guidegym.exception.ResourceNotFoundException;
import com.guidegym.repository.OrderRepository;
import com.guidegym.repository.PaymentRepository;
import com.guidegym.repository.RefundRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class RefundService {

    private final RefundRepository refundRepository;
    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private final InventoryService inventoryService;
    private final OrderStateMachine orderStateMachine;

    @Transactional
    public RefundResponse processRefund(RefundRequest request) {
        Order order = orderRepository.findById(request.getOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + request.getOrderId()));

        Payment payment = paymentRepository.findByOrderId(order.getId())
                .orElseThrow(() -> new BadRequestException("No payment found for order: " + order.getId()));

        if (payment.getStatus() != PaymentStatus.COMPLETED && payment.getStatus() != PaymentStatus.PARTIALLY_REFUNDED) {
            throw new BadRequestException("Payment must be completed to issue a refund. Current status: " + payment.getStatus());
        }

        // Calculate total already refunded
        BigDecimal totalRefunded = refundRepository.findAllByOrderId(order.getId()).stream()
                .filter(r -> r.getStatus() == RefundStatus.COMPLETED)
                .map(Refund::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal refundAmount = request.getAmount();
        BigDecimal maxRefundable = payment.getAmount().subtract(totalRefunded);

        if (refundAmount.compareTo(maxRefundable) > 0) {
            throw new BadRequestException(
                    String.format("Refund amount %.2f exceeds maximum refundable %.2f", refundAmount, maxRefundable));
        }

        // Determine refund type
        boolean isFullRefund = refundAmount.compareTo(maxRefundable) == 0;
        RefundType refundType = isFullRefund ? RefundType.FULL : RefundType.PARTIAL;

        String refundRef = "RFD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        Refund refund = Refund.builder()
                .order(order)
                .payment(payment)
                .amount(refundAmount)
                .refundType(refundType)
                .status(RefundStatus.COMPLETED)
                .reason(request.getReason())
                .transactionReference(refundRef)
                .processedBy(request.getProcessedBy())
                .build();

        refund = refundRepository.save(refund);

        // Update payment status
        if (isFullRefund) {
            payment.setStatus(PaymentStatus.REFUNDED);
        } else {
            payment.setStatus(PaymentStatus.PARTIALLY_REFUNDED);
        }
        paymentRepository.save(payment);

        // Update order status
        if (isFullRefund) {
            orderStateMachine.transition(order, OrderStatus.REFUNDED, "ADMIN", "Full refund processed: " + request.getReason());
        } else {
            if (order.getStatus() == OrderStatus.DELIVERED) {
                orderStateMachine.transition(order, OrderStatus.PARTIALLY_REFUNDED, "ADMIN", "Partial refund processed: " + request.getReason());
            }
        }

        // Restock inventory if requested
        if (request.isRestockItems()) {
            for (OrderItem item : order.getItems()) {
                inventoryService.restockFromRefund(item.getProduct().getId(), item.getQuantity(), refund.getId());
            }
        }

        log.info("Refund {} processed for order {}: {} {} (restock={})",
                refund.getId(), order.getId(), refundType, refundAmount, request.isRestockItems());

        return mapToResponse(refund);
    }

    @Transactional(readOnly = true)
    public List<RefundResponse> getRefundsByOrderId(Long orderId) {
        return refundRepository.findAllByOrderId(orderId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<RefundResponse> getAllRefunds() {
        return refundRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt")).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public RefundResponse getRefundById(Long refundId) {
        Refund refund = refundRepository.findById(refundId)
                .orElseThrow(() -> new ResourceNotFoundException("Refund not found: " + refundId));
        return mapToResponse(refund);
    }

    private RefundResponse mapToResponse(Refund refund) {
        return RefundResponse.builder()
                .id(refund.getId())
                .orderId(refund.getOrder().getId())
                .paymentId(refund.getPayment().getId())
                .amount(refund.getAmount())
                .refundType(refund.getRefundType().name())
                .status(refund.getStatus().name())
                .reason(refund.getReason())
                .transactionReference(refund.getTransactionReference())
                .processedBy(refund.getProcessedBy())
                .createdAt(refund.getCreatedAt())
                .build();
    }
}
