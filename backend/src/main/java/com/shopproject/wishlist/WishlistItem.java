/**
 * @file WishlistItem.java
 * @author Nazar Buzyl
 * @institution Hochschule Bremen
 * @project Online-Shop Projekt (SWSYS Sommersemester 2026)
 * @date 2026-07-03
 */
package com.shopproject.wishlist;

import java.util.UUID;

public record WishlistItem(
        UUID id,
        UUID userId,
        UUID productId
) {}