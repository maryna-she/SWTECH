/**
 * @file LoginRequest.java
 * @author Nazar Buzyl
 * @institution Hochschule Bremen
 * @project Online-Shop Projekt (SWSYS Sommersemester 2026)
 * @date 2026-07-03
 */
package com.shopproject.user.dto;

public record LoginRequest(
        String email,
        String password
) {
}
