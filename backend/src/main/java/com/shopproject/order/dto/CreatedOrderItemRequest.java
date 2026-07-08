package com.shopproject.order.dto;

import java.util.UUID;

public record CreatedOrderItemRequest (
   UUID productId,
    Integer quantity
    ){
}
