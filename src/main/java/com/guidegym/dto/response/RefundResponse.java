package com.guidegym.dto.response;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
public class RefundResponse {

    private Long id;
    private Long orderId;
    private Long paymentId;
    private BigDecimal amount;
    private String refundType;
    private String status;
    private String reason;
    private String transactionReference;
    private String processedBy;
    private LocalDateTime createdAt;
}
