/**
 * @file User.java
 * @author Nazar Buzyl
 * @institution Hochschule Bremen
 * @project Online-Shop Projekt (SWSYS Sommersemester 2026)
 * @date 2026-07-03
 */
package com.shopproject.user.model;

import java.util.UUID;

public record User(
    UUID id,
    String firstName,
    String lastName,
    String email,
    UserRole role,
    boolean isDeleted,
    String avatarUrl
){}
