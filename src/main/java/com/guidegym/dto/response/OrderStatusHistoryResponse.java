package com.guidegym.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class OrderStatusHistoryResponse {

    private Long id;
    private Long orderId;
    private String fromStatus;
    private String toStatus;
    private String changedBy;
    private String reason;
    private LocalDateTime createdAt;
}
