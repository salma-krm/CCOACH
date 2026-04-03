package com.guidegym.dto.request;

import com.guidegym.entity.SubscriptionType;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CreateSubscriptionRequest {

    @NotNull
    private Long clientId;

    @NotNull
    private SubscriptionType subscriptionType;
}
