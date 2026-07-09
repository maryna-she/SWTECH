/**
 * @file ReviewRepository.java
 * @author Nazar Buzyl
 * @institution Hochschule Bremen
 * @project Online-Shop Projekt (SWSYS Sommersemester 2026)
 * @date 2026-07-03
 */
package com.shopproject.review;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface ReviewRepository extends JpaRepository<ReviewEntity, UUID> {
    Page<ReviewEntity> findByProductId(UUID productId, Pageable pageable);
    boolean existsByProductIdAndUserId(UUID productId, UUID userId);

    long countByProductId(UUID productId);

    @Query("select avg(r.rating) from ReviewEntity r where r.productId = :productId")
    Double averageRatingByProductId(@Param("productId") UUID productId);

    // Aggregierte Bewertungsstatistik pro Produkt in einer einzigen Abfrage,
    // damit die Produktliste nicht pro Produkt eine eigene Abfrage benötigt.
    @Query("select r.productId as productId, avg(r.rating) as average, count(r) as count " +
           "from ReviewEntity r group by r.productId")
    List<RatingSummary> aggregateRatings();

    interface RatingSummary {
        UUID getProductId();
        Double getAverage();
        long getCount();
    }
}