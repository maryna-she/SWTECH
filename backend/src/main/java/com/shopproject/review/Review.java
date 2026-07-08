/**
 * @file Review.java
 * @author Nazar Buzyl
 * @institution Hochschule Bremen
 * @project Online-Shop Projekt (SWSYS Sommersemester 2026)
 * @date 2026-07-03
 */
package com.shopproject.review;

import java.time.LocalDateTime;
import java.util.UUID;

public record Review(
        UUID id,
        UUID productId,
        UUID userId,
        Integer rating,
        String comment,
        LocalDateTime createdAt
) {}