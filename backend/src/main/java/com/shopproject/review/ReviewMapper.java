/**
 * @file ReviewMapper.java
 * @author Nazar Buzyl
 * @institution Hochschule Bremen
 * @project Online-Shop Projekt (SWSYS Sommersemester 2026)
 * @date 2026-07-03
 */
package com.shopproject.review;

import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class ReviewMapper {
    public Review toDomain(ReviewEntity entity, String authorAvatar) {
        return new Review(
                entity.getId(),
                entity.getProductId(),
                entity.getUserId(),
                entity.getAuthorName(),
                authorAvatar,
                entity.getRating(),
                entity.getTitle(),
                entity.getComment(),
                List.copyOf(entity.getPhotos()),
                entity.getCreatedAt()
        );
    }
}
