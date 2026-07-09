package com.shopproject.returns;

import java.util.UUID;

/**
 * Schlankes DTO für Rücksendungen. Vermeidet die Serialisierung des gesamten
 * JPA-Graphen (OrderItem -> ShopOrder -> Customer ...) und liefert dem Frontend
 * genau die Felder, die es benötigt.
 */
public record ReturnResponse(
        UUID id,
        UUID orderItemId,
        String returnReason,
        ReturnStatus returnStatus
) {
    public static ReturnResponse from(ReturnRequestEntity entity) {
        return new ReturnResponse(
                entity.getId(),
                entity.getOrderItem().getId(),
                entity.getReturnReason(),
                entity.getReturnStatus()
        );
    }
}
