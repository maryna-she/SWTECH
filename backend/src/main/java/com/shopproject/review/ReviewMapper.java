/**
 * @file ReviewMapper.java
 * @author Nazar Buzyl
 * @institution Hochschule Bremen
 * @project Online-Shop Projekt (SWSYS Sommersemester 2026)
 * @date 2026-07-03
 */
package com.shopproject.review;

import org.springframework.stereotype.Component;

@Component
public class ReviewMapper {
    public Review toDomain(ReviewEntity entity) {
        return new Review(
                entity.getId(),
                entity.getProductId(),
                entity.getUserId(),
                entity.getRating(),
                entity.getComment(),
                entity.getCreatedAt()
        );
    }
}