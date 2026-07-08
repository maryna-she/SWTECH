/**
 * @file ErrorResponse.java
 * @author Nazar Buzyl
 * @institution Hochschule Bremen
 * @project Online-Shop Projekt (SWSYS Sommersemester 2026)
 * @date 2026-07-03
 */
package com.shopproject.exception;

import java.time.LocalDateTime;

/**
 * Ein standardisiertes Format für alle API-Fehlermeldungen.
 */
public record ErrorResponse(
        int status,
        String error,
        String message,
        LocalDateTime timestamp,
        String path
) {
}
