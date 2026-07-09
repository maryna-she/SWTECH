/**
 * @file Product.java
 * @author Nazar Buzyl
 * @institution Hochschule Bremen
 * @project Online-Shop Projekt (SWSYS Sommersemester 2026)
 * @date 2026-07-03
 */
package com.shopproject.products;

import java.math.BigDecimal;
import java.util.UUID;
/**
 * Repräsentiert das Domänenmodell und fungiert als Data Transfer Object (DTO).
 * Wird genutzt, um Produktdaten zwischen den Schichten (Service -> Controller -> Client)
 * zu transportieren, ohne datenbankspezifische Logik oder Annotationen zu enthalten.
 */
public record Product(
        UUID id,
        String name,
        String description,
        BigDecimal price,
        Integer stockQuantity,
        Double averageRating,
        long reviewCount
) {
}
