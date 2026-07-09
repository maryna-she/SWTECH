/**
 * @file ProductsService.java
 * @author Nazar Buzyl
 * @institution Hochschule Bremen
 * @project Online-Shop Projekt (SWSYS Sommersemester 2026)
 * @date 2026-07-03
 */
package com.shopproject.products;

import com.shopproject.exception.ResourceNotFoundException;
import com.shopproject.review.ReviewRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * Die Geschäftslogikschicht (Service Layer).
 * Orchestriert die Datenabfrage über das Repository, wendet Geschäftsregeln an und
 * nutzt den Mapper, um Datenbank-Entitäten in DTOs umzuwandeln, bevor sie an den Controller übergeben werden.
 */
@Service
public class ProductsService {
    private static final Logger log = LoggerFactory.getLogger(ProductsService.class);
    private final ProductsRepository repository;
    private final ReviewRepository reviewRepository;
    private final ProductMapper mapper;

    public ProductsService(ProductsRepository repository, ReviewRepository reviewRepository, ProductMapper mapper) {
        this.repository = repository;
        this.reviewRepository = reviewRepository;
        this.mapper = mapper;
    }

    public Product getProductById(UUID id) {
        ProductEntity productEntity = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Not found product by id = " + id));

        return mapper.toDomain(
                productEntity,
                reviewRepository.averageRatingByProductId(id),
                reviewRepository.countByProductId(id)
        );
    }

    public List<Product> searchAllByFilter(ProductSearchFilter filter) {
        int pageSize = filter.pageSize() != null
                ? filter.pageSize() : 10;
        int pageNumber = filter.pageNumber() != null
                ? filter.pageNumber() : 0;

        Pageable pageable = Pageable
                .ofSize(pageSize)
                .withPage(pageNumber);

        List<ProductEntity> allEntities = repository.searchAllByFilter(
                filter.name(),
                pageable
        );

        // Bewertungsstatistik für alle Produkte in einer Abfrage laden (vermeidet N+1).
        Map<UUID, ReviewRepository.RatingSummary> ratings = reviewRepository.aggregateRatings()
                .stream()
                .collect(Collectors.toMap(ReviewRepository.RatingSummary::getProductId, Function.identity()));

        return allEntities.stream()
                .map(entity -> {
                    ReviewRepository.RatingSummary summary = ratings.get(entity.getId());
                    Double average = summary != null ? summary.getAverage() : null;
                    long count = summary != null ? summary.getCount() : 0L;
                    return mapper.toDomain(entity, average, count);
                })
                .toList();
    }
}
