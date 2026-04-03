package com.guidegym.service;

import com.guidegym.dto.response.StripeCheckoutSessionResponse;
import com.guidegym.entity.Order;
import com.guidegym.entity.OrderItem;
import com.guidegym.entity.OrderStatus;
import com.guidegym.entity.PaymentStatus;
import com.guidegym.exception.BadRequestException;
import com.guidegym.exception.ForbiddenException;
import com.guidegym.exception.ResourceNotFoundException;
import com.guidegym.exception.UnauthorizedException;
import com.guidegym.repository.OrderRepository;
import com.stripe.Stripe;
import com.stripe.exception.StripeException;
import com.stripe.model.checkout.Session;
import com.stripe.param.checkout.SessionCreateParams;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class StripeCheckoutService {

    private final OrderRepository orderRepository;

    @Value("${app.stripe.secret-key:}")
    private String stripeSecretKey;

    @Value("${app.stripe.currency:mad}")
    private String stripeCurrency;

    @Value("${app.stripe.frontend-base-url:http://localhost:5173}")
    private String frontendBaseUrl;

    @Transactional(readOnly = true)
    public StripeCheckoutSessionResponse createCheckoutSession(Long userId, Long orderId) {
        try {
            if (userId == null) {
                throw new UnauthorizedException("Authentication required");
            }

            if (stripeSecretKey == null || stripeSecretKey.isBlank()) {
                throw new BadRequestException("Stripe is not configured. Missing STRIPE_SECRET.");
            }

            Order order = orderRepository.findById(orderId)
                    .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));

            if (order.getUser() == null || order.getUser().getId() == null) {
                throw new BadRequestException("Order owner is invalid");
            }

            if (!order.getUser().getId().equals(userId)) {
                throw new ForbiddenException("You don't have access to this order");
            }

            if (order.getReservationExpiresAt() != null && order.getReservationExpiresAt().isBefore(LocalDateTime.now())) {
                throw new BadRequestException("Order reservation has expired. Please create a new order.");
            }

            if (order.getStatus() != OrderStatus.PENDING && order.getStatus() != OrderStatus.CONFIRMED) {
                throw new BadRequestException("Order is not in a payable state. Current status: " + order.getStatus());
            }

            if (order.getPayment() != null && order.getPayment().getStatus() == PaymentStatus.COMPLETED) {
                throw new BadRequestException("Payment already completed for this order");
            }

            if (order.getItems() == null || order.getItems().isEmpty()) {
                throw new BadRequestException("Order has no items to pay");
            }

            if (stripeCurrency == null || stripeCurrency.isBlank()) {
                throw new BadRequestException("Stripe currency is not configured");
            }

            if (frontendBaseUrl == null || frontendBaseUrl.isBlank()) {
                throw new BadRequestException("Frontend base URL is not configured");
            }

            Stripe.apiKey = stripeSecretKey;

            List<SessionCreateParams.LineItem> lineItems = new ArrayList<>();
            for (OrderItem item : order.getItems()) {
                if (item.getQuantity() == null || item.getQuantity() <= 0) {
                    throw new BadRequestException("Invalid order item quantity for order " + order.getId());
                }
                if (item.getUnitPrice() == null || item.getUnitPrice().signum() <= 0) {
                    throw new BadRequestException("Invalid order item price for order " + order.getId());
                }

                long unitAmount = item.getUnitPrice()
                        .movePointRight(2)
                        .setScale(0, RoundingMode.HALF_UP)
                        .longValueExact();

                String productName = item.getProduct() != null && item.getProduct().getName() != null
                        ? item.getProduct().getName()
                        : "Product " + item.getId();

                SessionCreateParams.LineItem.PriceData.ProductData productData =
                        SessionCreateParams.LineItem.PriceData.ProductData.builder()
                                .setName(productName)
                                .build();

                SessionCreateParams.LineItem.PriceData priceData =
                        SessionCreateParams.LineItem.PriceData.builder()
                                .setCurrency(stripeCurrency.toLowerCase())
                                .setUnitAmount(unitAmount)
                                .setProductData(productData)
                                .build();

                lineItems.add(
                        SessionCreateParams.LineItem.builder()
                                .setQuantity(Long.valueOf(item.getQuantity()))
                                .setPriceData(priceData)
                                .build()
                );
            }

            String successUrl = frontendBaseUrl + "/client/orders/" + order.getId() + "?payment=success&session_id={CHECKOUT_SESSION_ID}";
            String cancelUrl = frontendBaseUrl + "/client/orders/" + order.getId() + "?payment=cancelled";

            SessionCreateParams params = SessionCreateParams.builder()
                    .setMode(SessionCreateParams.Mode.PAYMENT)
                    .setSuccessUrl(successUrl)
                    .setCancelUrl(cancelUrl)
                    .putMetadata("orderId", String.valueOf(order.getId()))
                    .putMetadata("userId", String.valueOf(userId))
                    .addAllLineItem(lineItems)
                    .build();

            Session session = Session.create(params);
            if (session.getUrl() == null || session.getUrl().isBlank()) {
                throw new BadRequestException("Stripe did not return a checkout URL");
            }

            return StripeCheckoutSessionResponse.builder()
                    .orderId(order.getId())
                    .sessionId(session.getId())
                    .checkoutUrl(session.getUrl())
                    .build();
        } catch (StripeException ex) {
            log.error("Stripe checkout session creation failed for order {}", orderId, ex);
            throw new BadRequestException("Unable to create Stripe checkout session: " + ex.getMessage());
        } catch (UnauthorizedException | ResourceNotFoundException | ForbiddenException | BadRequestException ex) {
            throw ex;
        } catch (RuntimeException ex) {
            log.error("Unexpected checkout session error for order {}", orderId, ex);
            throw new BadRequestException("Unable to initialize checkout session. Please verify order data and Stripe configuration.");
        }
    }
}

