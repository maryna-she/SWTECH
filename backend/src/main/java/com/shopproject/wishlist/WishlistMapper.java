/**
 * @file WishlistMapper.java
 * @author Nazar Buzyl
 * @institution Hochschule Bremen
 * @project Online-Shop Projekt (SWSYS Sommersemester 2026)
 * @date 2026-07-03
 */
package com.shopproject.wishlist;

import org.springframework.stereotype.Component;

@Component
public class WishlistMapper {

    public WishlistItem toDomain(WishlistItemEntity entity) {
        return new WishlistItem(
                entity.getId(),
                entity.getUserId(),
                entity.getProductId()
        );
    }
}