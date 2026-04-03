package com.guidegym.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StripeCheckoutSessionResponse {
    private Long orderId;
    private String sessionId;
    private String checkoutUrl;
}

