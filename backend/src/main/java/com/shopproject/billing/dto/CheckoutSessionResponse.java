package com.shopproject.billing.dto;

import java.util.UUID;

public record CheckoutSessionResponse(
        UUID orderId,
        String status,
        java.math.BigDecimal totalAmount
) {}
