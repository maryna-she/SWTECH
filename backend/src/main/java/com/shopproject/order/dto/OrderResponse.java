package com.shopproject.order.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record OrderResponse(
        Long id,
        LocalDateTime createdAt,
        String status,
        BigDecimal totalPrice,
        List<OrderItemResponse> items
) {
}
