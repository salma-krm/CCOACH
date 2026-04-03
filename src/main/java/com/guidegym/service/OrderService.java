package com.guidegym.service;

import com.guidegym.dto.request.CreateOrderRequest;
import com.guidegym.dto.request.OrderItemRequest;
import com.guidegym.dto.response.*;
import com.guidegym.entity.*;
import com.guidegym.exception.BadRequestException;
import com.guidegym.exception.ResourceNotFoundException;
import com.guidegym.repository.OrderRepository;
import com.guidegym.repository.OrderStatusHistoryRepository;
import com.guidegym.repository.PaymentRepository;
import com.guidegym.repository.ProductRepository;
import com.guidegym.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final PaymentRepository paymentRepository;
    private final InventoryService inventoryService;
    private final OrderStateMachine orderStateMachine;
    private final OrderStatusHistoryRepository statusHistoryRepository;

    @Value("${app.marketplace.reservation-timeout-minutes:30}")
    private int reservationTimeoutMinutes;

    @Transactional
    public OrderResponse createOrder(Long userId, CreateOrderRequest request) {
        // Idempotency check
        if (request.getIdempotencyKey() != null) {
            return orderRepository.findByIdempotencyKey(request.getIdempotencyKey())
                    .map(this::mapToResponse)
                    .orElseGet(() -> doCreateOrder(userId, request));
        }
        return doCreateOrder(userId, request);
    }

    private OrderResponse doCreateOrder(Long userId, CreateOrderRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));

        Order order = Order.builder()
                .user(user)
                .status(OrderStatus.PENDING)
                .shippingAddress(request.getShippingAddress())
                .notes(request.getNotes())
                .idempotencyKey(request.getIdempotencyKey())
                .reservationExpiresAt(LocalDateTime.now().plusMinutes(reservationTimeoutMinutes))
                .items(new ArrayList<>())
                .build();

        BigDecimal totalAmount = BigDecimal.ZERO;

        for (OrderItemRequest itemReq : request.getItems()) {
            Product product = productRepository.findById(itemReq.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + itemReq.getProductId()));

            if (!product.getActive()) {
                throw new BadRequestException("Product is not available: " + product.getName());
            }

            BigDecimal itemTotal = product.getPrice().multiply(BigDecimal.valueOf(itemReq.getQuantity()));

            OrderItem item = OrderItem.builder()
                    .order(order)
                    .product(product)
                    .quantity(itemReq.getQuantity())
                    .unitPrice(product.getPrice())
                    .totalPrice(itemTotal)
                    .build();

            order.getItems().add(item);
            totalAmount = totalAmount.add(itemTotal);
        }

        order.setTotalAmount(totalAmount);
        order = orderRepository.save(order);

        // Reserve stock with pessimistic locking (after order saved to have orderId)
        try {
            for (OrderItem item : order.getItems()) {
                inventoryService.reserveStock(item.getProduct().getId(), item.getQuantity(), order.getId());
            }
        } catch (BadRequestException e) {
            // Rollback: release any stock that was already reserved in this transaction
            // The @Transactional will rollback everything
            throw e;
        }

        // Log initial status
        statusHistoryRepository.save(OrderStatusHistory.builder()
                .order(order)
                .fromStatus(null)
                .toStatus(OrderStatus.PENDING)
                .changedBy("SYSTEM")
                .reason("Order created")
                .build());

        // Create Payment record
        Payment payment = Payment.builder()
                .order(order)
                .amount(order.getTotalAmount())
                .paymentMethod(request.getPaymentMethod())
                .status(PaymentStatus.PENDING)
                .build();
        paymentRepository.save(payment);
        order.setPayment(payment);

        // For non-Stripe methods, auto-confirm the order
        if (request.getPaymentMethod() == PaymentMethod.CASH_ON_DELIVERY
                || request.getPaymentMethod() == PaymentMethod.BANK_TRANSFER) {
            order = orderStateMachine.transition(order, OrderStatus.CONFIRMED, "SYSTEM",
                    "Auto-confirmed: " + request.getPaymentMethod().name());
        }

        log.info("Order {} created for user {} with payment method {} and reservation expiry at {}",
                order.getId(), userId, request.getPaymentMethod(), order.getReservationExpiresAt());

        return mapToResponse(order);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getUserOrders(Long userId) {
        return orderRepository.findAllByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public OrderResponse getOrderById(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));
        return mapToResponse(order);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getAllOrders(OrderStatus status) {
        List<Order> orders;
        if (status != null) {
            orders = orderRepository.findAllByStatusOrderByCreatedAtDesc(status);
        } else {
            orders = orderRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"));
        }
        return orders.stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Transactional
    public OrderResponse updateStatus(Long orderId, OrderStatus targetStatus) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));

        order = orderStateMachine.transition(order, targetStatus, "ADMIN", null);
        return mapToResponse(order);
    }

    @Transactional
    public OrderResponse cancelOrder(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));

        if (!order.getStatus().isCancellable()) {
            throw new BadRequestException("Cannot cancel order in status: " + order.getStatus());
        }

        // Release reserved inventory
        for (OrderItem item : order.getItems()) {
            inventoryService.releaseStock(item.getProduct().getId(), item.getQuantity(),
                    order.getId(), "Order cancelled");
        }

        order = orderStateMachine.transition(order, OrderStatus.CANCELLED, "USER", "Order cancelled by user");
        return mapToResponse(order);
    }

    @Transactional(readOnly = true)
    public List<OrderStatusHistoryResponse> getOrderHistory(Long orderId) {
        if (!orderRepository.existsById(orderId)) {
            throw new ResourceNotFoundException("Order not found: " + orderId);
        }
        return statusHistoryRepository.findAllByOrderIdOrderByCreatedAtDesc(orderId).stream()
                .map(h -> OrderStatusHistoryResponse.builder()
                        .id(h.getId())
                        .orderId(orderId)
                        .fromStatus(h.getFromStatus() != null ? h.getFromStatus().name() : null)
                        .toStatus(h.getToStatus().name())
                        .changedBy(h.getChangedBy())
                        .reason(h.getReason())
                        .createdAt(h.getCreatedAt())
                        .build())
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public MarketplaceStatsResponse getStats() {
        long totalOrders = orderRepository.count();
        long pendingOrders = orderRepository.countByStatus(OrderStatus.PENDING);

        BigDecimal totalRevenue = orderRepository.findAll().stream()
                .filter(o -> o.getStatus() == OrderStatus.DELIVERED || o.getStatus() == OrderStatus.PAID)
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long lowStockProducts = inventoryService.countLowStock();

        return MarketplaceStatsResponse.builder()
                .totalOrders(totalOrders)
                .pendingOrders(pendingOrders)
                .totalRevenue(totalRevenue)
                .lowStockProducts(lowStockProducts)
                .build();
    }

    private OrderResponse mapToResponse(Order order) {
        List<OrderItemResponse> itemResponses = order.getItems().stream()
                .map(item -> OrderItemResponse.builder()
                        .id(item.getId())
                        .productId(item.getProduct().getId())
                        .productName(item.getProduct().getName())
                        .productImageUrl(item.getProduct().getImageUrl())
                        .quantity(item.getQuantity())
                        .unitPrice(item.getUnitPrice())
                        .totalPrice(item.getTotalPrice())
                        .build())
                .collect(Collectors.toList());

        PaymentResponse paymentResponse = null;
        if (order.getPayment() != null) {
            Payment p = order.getPayment();
            paymentResponse = PaymentResponse.builder()
                    .id(p.getId())
                    .orderId(order.getId())
                    .amount(p.getAmount())
                    .paymentMethod(p.getPaymentMethod().name())
                    .status(p.getStatus().name())
                    .transactionReference(p.getTransactionReference())
                    .createdAt(p.getCreatedAt())
                    .build();
        }

        ShipmentResponse shipmentResponse = null;
        if (order.getShipment() != null) {
            Shipment s = order.getShipment();
            shipmentResponse = ShipmentResponse.builder()
                    .id(s.getId())
                    .orderId(order.getId())
                    .trackingNumber(s.getTrackingNumber())
                    .carrier(s.getCarrier())
                    .status(s.getStatus().name())
                    .shippedAt(s.getShippedAt())
                    .deliveredAt(s.getDeliveredAt())
                    .createdAt(s.getCreatedAt())
                    .build();
        }

        return OrderResponse.builder()
                .id(order.getId())
                .userId(order.getUser().getId())
                .userName(order.getUser().getFirstName() + " " + order.getUser().getLastName())
                .status(order.getStatus().name())
                .totalAmount(order.getTotalAmount())
                .shippingAddress(order.getShippingAddress())
                .notes(order.getNotes())
                .reservationExpiresAt(order.getReservationExpiresAt())
                .items(itemResponses)
                .payment(paymentResponse)
                .shipment(shipmentResponse)
                .createdAt(order.getCreatedAt())
                .build();
    }
}
