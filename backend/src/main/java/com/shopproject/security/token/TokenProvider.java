/**
 * @file TokenProvider.java
 * @author Nazar Buzyl
 * @institution Hochschule Bremen
 * @project Online-Shop Projekt (SWSYS Sommersemester 2026)
 * @date 2026-07-03
 */
package com.shopproject.security.token;

import com.shopproject.user.model.UserRole;

import java.util.UUID;

public interface TokenProvider {
    String generateToken(UUID userId, UserRole role);
    void invalidateToken(String token);
    boolean validateToken(String token);
    UUID getUserIdFromToken(String token);
}
