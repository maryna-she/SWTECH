package com.shopproject.order.dto;

import java.util.List;

public record CreateOrderRequest(
        String customerEmail,
        List<CreatedOrderItemRequest> items
) {
}
