/**
 * @file Review.java
 * @author Nazar Buzyl
 * @institution Hochschule Bremen
 * @project Online-Shop Projekt (SWSYS Sommersemester 2026)
 * @date 2026-07-03
 */
package com.shopproject.review;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public record Review(
        UUID id,
        UUID productId,
        UUID userId,
        String authorName,
        String authorAvatar,
        Integer rating,
        String title,
        String comment,
        List<String> photos,
        LocalDateTime createdAt
) {}
