/**
 * @file ReviewService.java
 * @author Nazar Buzyl
 * @institution Hochschule Bremen
 * @project Online-Shop Projekt (SWSYS Sommersemester 2026)
 * @date 2026-07-03
 */
package com.shopproject.review;

import com.shopproject.exception.ForbiddenException;
import com.shopproject.exception.ResourceAlreadyExistsException;
import com.shopproject.exception.ResourceNotFoundException;
import com.shopproject.products.ProductsRepository;
import com.shopproject.user.UserRepository;
import com.shopproject.user.model.UserEntity;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class ReviewService {
    private static final Logger log = LoggerFactory.getLogger(ReviewService.class);

    private final ReviewRepository reviewRepository;
    private final ProductsRepository productsRepository;
    private final UserRepository userRepository;
    private final ReviewMapper mapper;

    public ReviewService(ReviewRepository reviewRepository, ProductsRepository productsRepository, UserRepository userRepository, ReviewMapper mapper) {
        this.reviewRepository = reviewRepository;
        this.productsRepository = productsRepository;
        this.userRepository = userRepository;
        this.mapper = mapper;
    }

    @Transactional
    public Review createReview(CreateReviewRequest request) {
        UUID productId = request.productId();
        UUID userId = request.userId();
        if (reviewRepository.existsByProductIdAndUserId(productId, userId)) {
            throw new ResourceAlreadyExistsException("User has already reviewed this product.");
        }

        if (!userRepository.existsById(userId)) {
            throw new ResourceNotFoundException("User not found");
        }
        if (!productsRepository.existsById(productId)) {
            throw new ResourceNotFoundException("Product not found");
        }

        ReviewEntity entity = new ReviewEntity(
                null,
                productId,
                userId,
                request.authorName(),
                request.rating(),
                request.title(),
                request.comment(),
                request.photos()
        );
        ReviewEntity saved = reviewRepository.save(entity);

        return mapper.toDomain(saved, avatarOf(userId));
    }

    @Transactional
    public Review updateReview(UUID reviewId, UpdateReviewRequest request, UUID currentUserId) {
        ReviewEntity entity = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found"));

        // Nur der Autor darf seine eigene Bewertung bearbeiten.
        if (!entity.getUserId().equals(currentUserId)) {
            throw new ForbiddenException("You can only edit your own review.");
        }

        entity.update(request.rating(), request.title(), request.comment(), request.photos());

        return mapper.toDomain(reviewRepository.save(entity), avatarOf(entity.getUserId()));
    }

    @Transactional
    public void deleteReview(UUID reviewId, UUID currentUserId) {
        ReviewEntity entity = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found"));

        // Nur der Autor darf seine eigene Bewertung löschen.
        if (!entity.getUserId().equals(currentUserId)) {
            throw new ForbiddenException("You can only delete your own review.");
        }

        reviewRepository.delete(entity);
    }

    @Transactional(readOnly = true)
    public List<Review> getReviewsByProduct(UUID productId, int page, int size) {
        // Nach Erstellungsdatum aufsteigend, damit die Reihenfolge über Aufrufe hinweg stabil ist.
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").ascending());
        List<ReviewEntity> entities = reviewRepository.findByProductId(productId, pageable).getContent();

        // Aktuelle Profilfotos der Autoren in einer Abfrage laden (dynamisch: das Foto
        // wird nicht in der Bewertung eingefroren, sondern immer frisch verknüpft).
        List<UUID> authorIds = entities.stream().map(ReviewEntity::getUserId).distinct().toList();
        Map<UUID, String> avatars = userRepository.findAllById(authorIds).stream()
                .filter(u -> u.getAvatarUrl() != null)
                .collect(Collectors.toMap(UserEntity::getId, UserEntity::getAvatarUrl));

        return entities.stream()
                .map(entity -> mapper.toDomain(entity, avatars.get(entity.getUserId())))
                .toList();
    }

    // Aktuelles Profilfoto eines Benutzers oder {@code null}.
    private String avatarOf(UUID userId) {
        return userRepository.findById(userId)
                .map(UserEntity::getAvatarUrl)
                .orElse(null);
    }
}
