package com.guidegym.controller;

import com.guidegym.dto.request.CreateOrderRequest;
import com.guidegym.dto.response.ApiResponse;
import com.guidegym.dto.response.OrderResponse;
import com.guidegym.dto.response.ProductResponse;
import com.guidegym.dto.response.StripeCheckoutSessionResponse;
import com.guidegym.security.CustomUserDetails;
import com.guidegym.service.OrderService;
import com.guidegym.service.ProductService;
import com.guidegym.service.StripeCheckoutService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/client/marketplace")
@RequiredArgsConstructor
@Tag(name = "Client Marketplace")
public class MarketplaceController {

    private final OrderService orderService;
    private final ProductService productService;
    private final StripeCheckoutService stripeCheckoutService;

    @GetMapping("/products")
    public ResponseEntity<ApiResponse<List<ProductResponse>>> browseProducts() {
        List<ProductResponse> products = productService.getActiveProducts();
        return ResponseEntity.ok(ApiResponse.success("Products retrieved successfully", products));
    }

    @PostMapping("/orders")
    public ResponseEntity<ApiResponse<OrderResponse>> createOrder(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody CreateOrderRequest request) {
        OrderResponse order = orderService.createOrder(userDetails.getUserId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Order created successfully", order));
    }

    @GetMapping("/orders")
    public ResponseEntity<ApiResponse<List<OrderResponse>>> getMyOrders(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        List<OrderResponse> orders = orderService.getUserOrders(userDetails.getUserId());
        return ResponseEntity.ok(ApiResponse.success("Orders retrieved successfully", orders));
    }

    @GetMapping("/orders/{id}")
    public ResponseEntity<ApiResponse<OrderResponse>> getOrderById(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id) {
        OrderResponse order = orderService.getOrderById(id);
        if (!order.getUserId().equals(userDetails.getUserId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("You don't have access to this order"));
        }
        return ResponseEntity.ok(ApiResponse.success("Order retrieved successfully", order));
    }

    @PostMapping("/orders/{id}/cancel")
    public ResponseEntity<ApiResponse<OrderResponse>> cancelOrder(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id) {
        OrderResponse order = orderService.getOrderById(id);
        if (!order.getUserId().equals(userDetails.getUserId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("You don't have access to this order"));
        }
        OrderResponse cancelled = orderService.cancelOrder(id);
        return ResponseEntity.ok(ApiResponse.success("Order cancelled successfully", cancelled));
    }

    @PostMapping("/orders/{id}/checkout-session")
    public ResponseEntity<ApiResponse<StripeCheckoutSessionResponse>> createCheckoutSession(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id) {
        StripeCheckoutSessionResponse session = stripeCheckoutService.createCheckoutSession(userDetails.getUserId(), id);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Checkout session created successfully", session));
    }
}
