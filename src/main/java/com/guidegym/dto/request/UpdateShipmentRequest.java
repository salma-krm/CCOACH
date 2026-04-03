package com.guidegym.dto.request;

import com.guidegym.entity.ShipmentStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UpdateShipmentRequest {

    @NotNull(message = "Status is required")
    private ShipmentStatus status;

    private String trackingNumber;
}
