/**
 * @file ForbiddenException.java
 * @author Nazar Buzyl
 * @institution Hochschule Bremen
 * @project Online-Shop Projekt (SWSYS Sommersemester 2026)
 * @date 2026-07-03
 */
package com.shopproject.exception;

// Für HTTP 403 Forbidden: Benutzer ist authentifiziert, darf die Aktion aber nicht ausführen.
public class ForbiddenException extends RuntimeException {
    public ForbiddenException(String message) { super(message); }
}
