/**
 * @file UpdateReviewRequest.java
 * @author Nazar Buzyl
 * @institution Hochschule Bremen
 * @project Online-Shop Projekt (SWSYS Sommersemester 2026)
 * @date 2026-07-03
 */
package com.shopproject.review;

import java.util.List;

/**
 * Nutzdaten zum Bearbeiten einer bestehenden Bewertung. Autor, Produkt und
 * Erstellungszeitpunkt sind unveränderlich und daher nicht enthalten.
 */
public record UpdateReviewRequest(
        Integer rating,
        String title,
        String comment,
        List<String> photos) {
}
