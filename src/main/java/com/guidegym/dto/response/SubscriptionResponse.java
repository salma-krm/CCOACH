package com.guidegym.dto.response;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SubscriptionResponse {

    private Long id;
    private Long clientId;
    private String clientName;
    private String subscriptionType;
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    private Boolean active;
}
