package com.guidegym.service;

import com.guidegym.dto.request.CreateSubscriptionRequest;
import com.guidegym.dto.response.SubscriptionResponse;
import com.guidegym.entity.Subscription;
import com.guidegym.entity.SubscriptionType;
import com.guidegym.entity.User;
import com.guidegym.exception.BadRequestException;
import com.guidegym.exception.ResourceNotFoundException;
import com.guidegym.repository.SubscriptionRepository;
import com.guidegym.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class SubscriptionService {

    private final SubscriptionRepository subscriptionRepository;
    private final UserRepository userRepository;

    @Transactional
    public SubscriptionResponse createSubscription(CreateSubscriptionRequest req) {
        User client = userRepository.findById(req.getClientId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + req.getClientId()));

        // Deactivate existing active subscription if present
        subscriptionRepository.findByClientIdAndActiveTrue(req.getClientId())
                .ifPresent(existing -> {
                    existing.setActive(false);
                    subscriptionRepository.save(existing);
                });

        LocalDateTime startDate = LocalDateTime.now();
        LocalDateTime endDate;

        switch (req.getSubscriptionType()) {
            case MONTHLY:
                endDate = startDate.plusMonths(1);
                break;
            case QUARTERLY:
                endDate = startDate.plusMonths(3);
                break;
            case YEARLY:
                endDate = startDate.plusMonths(12);
                break;
            default:
                throw new BadRequestException("Invalid subscription type");
        }

        Subscription subscription = Subscription.builder()
                .client(client)
                .subscriptionType(req.getSubscriptionType())
                .startDate(startDate)
                .endDate(endDate)
                .active(true)
                .build();

        subscription = subscriptionRepository.save(subscription);
        return mapToSubscriptionResponse(subscription);
    }

    @Transactional(readOnly = true)
    public SubscriptionResponse getClientSubscription(Long clientId) {
        Subscription subscription = subscriptionRepository.findByClientIdAndActiveTrue(clientId)
                .orElseThrow(() -> new ResourceNotFoundException("No active subscription found for client id: " + clientId));
        return mapToSubscriptionResponse(subscription);
    }

    @Transactional
    public void cancelSubscription(Long subscriptionId) {
        Subscription subscription = subscriptionRepository.findById(subscriptionId)
                .orElseThrow(() -> new ResourceNotFoundException("Subscription not found with id: " + subscriptionId));

        subscription.setActive(false);
        subscriptionRepository.save(subscription);
    }

    @Transactional(readOnly = true)
    public boolean hasActiveSubscription(Long clientId) {
        return subscriptionRepository
                .findByClientIdAndActiveTrueAndEndDateAfter(clientId, LocalDateTime.now())
                .isPresent();
    }

    private SubscriptionResponse mapToSubscriptionResponse(Subscription subscription) {
        User client = subscription.getClient();
        return SubscriptionResponse.builder()
                .id(subscription.getId())
                .clientId(client.getId())
                .clientName(client.getFirstName() + " " + client.getLastName())
                .subscriptionType(subscription.getSubscriptionType().name())
                .startDate(subscription.getStartDate())
                .endDate(subscription.getEndDate())
                .active(subscription.getActive())
                .build();
    }
}
