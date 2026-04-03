package com.guidegym.dto.response;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class OrderResponse {

    private Long id;
    private Long userId;
    private String userName;
    private String status;
    private BigDecimal totalAmount;
    private String shippingAddress;
    private String notes;
    private LocalDateTime reservationExpiresAt;
    private List<OrderItemResponse> items;
    private PaymentResponse payment;
    private ShipmentResponse shipment;
    private LocalDateTime createdAt;
}
