/**
 * @file Cart.java
 * @author Nazar Buzyl
 * @institution Hochschule Bremen
 * @project Online-Shop Projekt (SWSYS Sommersemester 2026)
 * @date 2026-07-03
 */
package com.shopproject.cart;

import java.util.List;
import java.util.UUID;

public record Cart(
        UUID id,
       UUID userId,
       List<CartItem> items
) {
}
