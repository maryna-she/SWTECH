/**
 * @file CreateReviewRequest.java
 * @author Nazar Buzyl
 * @institution Hochschule Bremen
 * @project Online-Shop Projekt (SWSYS Sommersemester 2026)
 * @date 2026-07-03
 */
package com.shopproject.review;

import java.util.List;
import java.util.UUID;

public record CreateReviewRequest(
        UUID userId,
        UUID productId,
        String authorName,
        Integer rating,
        String title,
        String comment,
        List<String> photos) {
}
