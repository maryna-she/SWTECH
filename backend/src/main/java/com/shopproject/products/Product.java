/**
 * @file Product.java
 * @author Nazar Buzyl
 * @institution Hochschule Bremen
 * @project Online-Shop Projekt (SWSYS Sommersemester 2026)
 * @date 2026-07-03
 */
package com.shopproject.products;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
/**
 * Repräsentiert das Domänenmodell und fungiert als Data Transfer Object (DTO).
 * Wird genutzt, um Produktdaten zwischen den Schichten (Service -> Controller -> Client)
 * zu transportieren, ohne datenbankspezifische Logik oder Annotationen zu enthalten.
 * name/description sind die englischen Basiswerte; nameDe/descriptionDe die deutschen Übersetzungen.
 */
public record Product(
        UUID id,
        String name,
        String nameDe,
        String description,
        String descriptionDe,
        BigDecimal price,
        Integer stockQuantity,
        List<String> categories,
        List<String> imageUrls,
        List<String> detailsEn,
        List<String> detailsDe,
        Double averageRating,
        Long reviewCount
) {
}
