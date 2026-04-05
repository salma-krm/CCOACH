package com.guidegym.service;

import com.guidegym.dto.request.CreateShipmentRequest;
import com.guidegym.dto.request.UpdateShipmentRequest;
import com.guidegym.dto.response.ShipmentResponse;
import com.guidegym.entity.Order;
import com.guidegym.entity.OrderStatus;
import com.guidegym.entity.Shipment;
import com.guidegym.entity.ShipmentStatus;
import com.guidegym.exception.BadRequestException;
import com.guidegym.exception.ResourceNotFoundException;
import com.guidegym.repository.OrderRepository;
import com.guidegym.repository.ShipmentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ShipmentService {

    private final ShipmentRepository shipmentRepository;
    private final OrderRepository orderRepository;
    private final OrderLifecycleService orderLifecycleService;

    @Transactional
    public ShipmentResponse createShipment(CreateShipmentRequest request) {
        Order order = orderRepository.findById(request.getOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + request.getOrderId()));

        if (order.getStatus() != OrderStatus.PENDING && order.getStatus() != OrderStatus.CONFIRMED
                && order.getStatus() != OrderStatus.PROCESSING) {
            throw new BadRequestException("Cannot create shipment for order with status: " + order.getStatus());
        }

        if (shipmentRepository.findByOrderId(order.getId()).isPresent()) {
            throw new BadRequestException("Shipment already exists for this order");
        }

        Shipment shipment = Shipment.builder()
                .order(order)
                .trackingNumber(request.getTrackingNumber())
                .carrier(request.getCarrier())
                .status(ShipmentStatus.PREPARING)
                .build();

        shipment = shipmentRepository.save(shipment);

        // Update order status
        orderLifecycleService.onShipmentCreated(order.getId());

        log.info("Shipment {} created for order {}", shipment.getId(), order.getId());

        return mapToResponse(shipment);
    }

    @Transactional
    public ShipmentResponse updateShipment(Long shipmentId, UpdateShipmentRequest request) {
        Shipment shipment = shipmentRepository.findByIdWithOrderAndUser(shipmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Shipment not found: " + shipmentId));

        ShipmentStatus currentStatus = shipment.getStatus();
        ShipmentStatus targetStatus = request.getStatus();

        // Validate transition
        if (!currentStatus.canTransitionTo(targetStatus)) {
            throw new BadRequestException(
                    String.format("Invalid shipment status transition: %s -> %s", currentStatus, targetStatus));
        }

        shipment.setStatus(targetStatus);

        if (request.getTrackingNumber() != null) {
            shipment.setTrackingNumber(request.getTrackingNumber());
        }

        if (targetStatus == ShipmentStatus.SHIPPED) {
            shipment.setShippedAt(LocalDateTime.now());
            orderLifecycleService.onShipmentShipped(shipment.getOrder().getId());
        }

        if (targetStatus == ShipmentStatus.DELIVERED) {
            shipment.setDeliveredAt(LocalDateTime.now());
            orderLifecycleService.onShipmentDelivered(shipment.getOrder().getId());
        }

        if (targetStatus == ShipmentStatus.LOST) {
            orderLifecycleService.onShipmentLost(shipment.getOrder().getId());
        }

        shipment = shipmentRepository.save(shipment);

        log.info("Shipment {} updated: {} -> {}", shipmentId, currentStatus, targetStatus);

        return mapToResponse(shipment);
    }

    @Transactional(readOnly = true)
    public List<ShipmentResponse> getAllShipments() {
        return shipmentRepository.findAllWithOrderAndUser().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    private ShipmentResponse mapToResponse(Shipment shipment) {
        Order order = shipment.getOrder();
        String customerName = order.getUser().getFirstName() + " " + order.getUser().getLastName();

        return ShipmentResponse.builder()
                .id(shipment.getId())
                .orderId(order.getId())
                .trackingNumber(shipment.getTrackingNumber())
                .carrier(shipment.getCarrier())
                .status(shipment.getStatus().name())
                .shippedAt(shipment.getShippedAt())
                .deliveredAt(shipment.getDeliveredAt())
                .createdAt(shipment.getCreatedAt())
                .customerName(customerName)
                .orderStatus(order.getStatus().name())
                .orderAmount(order.getTotalAmount())
                .shippingAddress(order.getShippingAddress())
                .build();
    }
}
