package com.guidegym.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class ShipmentResponse {

    private Long id;
    private Long orderId;
    private String trackingNumber;
    private String carrier;
    private String status;
    private LocalDateTime shippedAt;
    private LocalDateTime deliveredAt;
    private LocalDateTime createdAt;

    // Order details for admin views
    private String customerName;
    private String orderStatus;
    private java.math.BigDecimal orderAmount;
    private String shippingAddress;
}
