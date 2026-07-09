/**
 * @file AvatarRequest.java
 * @author Nazar Buzyl
 * @institution Hochschule Bremen
 * @project Online-Shop Projekt (SWSYS Sommersemester 2026)
 * @date 2026-07-03
 */
package com.shopproject.user.dto;

/** Nutzlast zum Setzen des Profilfotos (Data-URL). */
public record AvatarRequest(String avatar) {
}
