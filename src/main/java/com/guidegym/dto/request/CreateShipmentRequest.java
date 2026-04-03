package com.guidegym.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CreateShipmentRequest {

    @NotNull(message = "Order ID is required")
    private Long orderId;

    private String trackingNumber;

    private String carrier;
}
