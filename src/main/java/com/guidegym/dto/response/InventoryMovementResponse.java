package com.guidegym.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class InventoryMovementResponse {

    private Long id;
    private Long productId;
    private String productName;
    private String movementType;
    private Integer quantity;
    private Long referenceId;
    private String referenceType;
    private String reason;
    private Integer quantityBefore;
    private Integer quantityAfter;
    private Integer reservedBefore;
    private Integer reservedAfter;
    private LocalDateTime createdAt;
}
