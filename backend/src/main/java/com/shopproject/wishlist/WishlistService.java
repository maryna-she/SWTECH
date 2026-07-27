/**
 * @file WishlistService.java
 * @author Nazar Buzyl
 * @institution Hochschule Bremen
 * @project Online-Shop Projekt (SWSYS Sommersemester 2026)
 * @date 2026-07-03
 */
package com.shopproject.wishlist;

import com.shopproject.exception.ResourceAlreadyExistsException;
import com.shopproject.exception.ResourceNotFoundException;
import com.shopproject.products.ProductEntity;
import com.shopproject.products.ProductsRepository;
import com.shopproject.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class WishlistService {
    private final WishlistRepository wishlistRepository;
    private final ProductsRepository productsRepository;
    private final UserRepository userRepository;
    private final WishlistMapper mapper;

    public WishlistService(WishlistRepository wishlistRepository, ProductsRepository productsRepository, UserRepository userRepository, WishlistMapper mapper) {
        this.wishlistRepository = wishlistRepository;
        this.productsRepository = productsRepository;
        this.userRepository = userRepository;
        this.mapper = mapper;
    }

    @Transactional
    public WishlistItem addProductToWishlist(UUID userId, UUID productId) {
        if (wishlistRepository.findByUserIdAndProductId(userId, productId).isPresent()) {
            throw new ResourceAlreadyExistsException("Product is already in wishlist");
        }

        if (!userRepository.existsById(userId)) {
            throw new ResourceNotFoundException("User not found");
        }
        if (!productsRepository.existsById(productId)) {
            throw new ResourceNotFoundException("Product not found");
        }

        WishlistItemEntity saved = wishlistRepository.save(new WishlistItemEntity(null, userId, productId));
        return mapper.toDomain(saved);
    }

    @Transactional(readOnly = true)
    public List<WishlistItem> getUserWishlist(UUID userId) {
        List<WishlistItemEntity> items = wishlistRepository.findAllByUserId(userId);

        List<UUID> productIds = items.stream()
                .map(WishlistItemEntity::getProductId)
                .toList();
        if (productIds.isEmpty()) {
            return List.of();
        }

        // Verwaiste Einträge (Produkt existiert nicht mehr) nur aus der Antwort ausblenden,
        // ohne den Datenbestand zu verändern. So zählt der Wunschlisten-Zähler nur, was
        // tatsächlich angezeigt werden kann, ohne dass gespeicherte Einträge gelöscht werden.
        Set<UUID> existingProductIds = productsRepository.findAllById(productIds).stream()
                .map(ProductEntity::getId)
                .collect(Collectors.toSet());

        return items.stream()
                .filter(item -> existingProductIds.contains(item.getProductId()))
                .map(mapper::toDomain)
                .toList();
    }

    @Transactional
    public void removeProductFromWishlist(UUID userId, UUID productId) {
        WishlistItemEntity item = wishlistRepository.findByUserIdAndProductId(userId, productId)
                .orElseThrow(() -> new ResourceNotFoundException("Wishlist item not found"));
        wishlistRepository.delete(item);
    }
}