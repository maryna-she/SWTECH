/**
 * @file CartService.java
 * @author Nazar Buzyl
 * @institution Hochschule Bremen
 * @project Online-Shop Projekt (SWSYS Sommersemester 2026)
 * @date 2026-07-03
 */
package com.shopproject.cart;

import com.shopproject.exception.ResourceNotFoundException;
import com.shopproject.products.ProductEntity;
import com.shopproject.products.ProductsRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class CartService {
    private static final Logger log = LoggerFactory.getLogger(CartService.class);
    private final CartRepository repository;
    private final ProductsRepository productsRepository;
    private final CartMapper mapper;

    public CartService(CartRepository repository, ProductsRepository productsRepository, CartMapper mapper) {
        this.repository = repository;
        this.productsRepository = productsRepository;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public Cart getCartByUserId(UUID userId) {
        CartEntity cartEntity = repository.findByUserId(userId)
                .orElseGet(() -> new CartEntity(null, userId));

        return toDomainWithoutOrphans(cartEntity);
    }

    @Transactional
    public Cart addQuantityToItem(UUID userId, UUID productId, Integer quantity) {
        if (quantity == null || quantity <= 0) {
            throw new IllegalArgumentException("Die Menge muss größer als 0 sein.");
        }
        CartEntity cartEntity = getOrCreateCart(userId);

        cartEntity.getItems().stream()
                .filter(item -> item.getProductId().equals(productId))
                .findFirst()
                .ifPresentOrElse(
                        existingItem -> existingItem.setQuantity(existingItem.getQuantity() + quantity),
                        () -> cartEntity.addItem(new CartItemEntity(null, productId, quantity))
                );

        CartEntity savedCart = repository.save(cartEntity);
        return toDomainWithoutOrphans(savedCart);
    }

    @Transactional
    public Cart setExactQuantity(UUID userId, UUID productId, Integer exactQuantity) {
        if (exactQuantity == null || exactQuantity <= 0) {
            throw new IllegalArgumentException("Die Menge muss größer als 0 sein.");
        }
        CartEntity cartEntity = getOrCreateCart(userId);

        cartEntity.getItems().stream()
                .filter(item -> item.getProductId().equals(productId))
                .findFirst()
                .ifPresentOrElse(
                        existingItem -> existingItem.setQuantity(exactQuantity),
                        () -> cartEntity.addItem(new CartItemEntity(null, productId, exactQuantity))
                );

        return toDomainWithoutOrphans(repository.save(cartEntity));
    }

    @Transactional
    public Cart removeItem(UUID userId, UUID productId) {
        CartEntity cartEntity = repository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found for user: " + userId));

        cartEntity.getItems().removeIf(item -> item.getProductId().equals(productId));

        return toDomainWithoutOrphans(repository.save(cartEntity));
    }

    private CartEntity getOrCreateCart(UUID userId) {
        return repository.findByUserId(userId)
                .orElseGet(() -> repository.save(new CartEntity(null, userId)));
    }

    /**
     * Bildet den Warenkorb auf das Domänenmodell ab und lässt dabei verwaiste Positionen
     * (Produkt existiert nicht mehr) aus der Antwort weg. Der Datenbestand wird dabei
     * NICHT verändert – so bleiben die gespeicherten Positionen erhalten, während der
     * Warenkorb-Zähler nur zählt, was tatsächlich angezeigt werden kann.
     */
    private Cart toDomainWithoutOrphans(CartEntity cartEntity) {
        Cart cart = mapper.toDomain(cartEntity);

        List<UUID> productIds = cart.items().stream()
                .map(CartItem::productId)
                .toList();

        if (productIds.isEmpty()) {
            return cart;
        }

        Set<UUID> existingProductIds = productsRepository.findAllById(productIds).stream()
                .map(ProductEntity::getId)
                .collect(Collectors.toSet());

        List<CartItem> visibleItems = cart.items().stream()
                .filter(item -> existingProductIds.contains(item.productId()))
                .toList();

        if (visibleItems.size() == cart.items().size()) {
            return cart;
        }

        return new Cart(cart.id(), cart.userId(), visibleItems);
    }
}
