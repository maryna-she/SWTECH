package com.shopproject;

import com.shopproject.cart.*;
import com.shopproject.exception.ResourceNotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.ArrayList;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.*;

/**
 * Unit-Tests für den CartService.
 * Überprüft die Geschäftslogik anhand der Pflichtenheft-Anforderungen (T-12 bis T-18).
 */
@ExtendWith(MockitoExtension.class)
class CartServiceTest {
    @Mock
    private CartRepository repository;
    @Mock
    private CartMapper mapper;
    @InjectMocks
    private CartService cartService;
    private UUID userId;
    private UUID productId;
    private CartEntity cartEntity;
    private Cart expectedCart;

    @BeforeEach
    void setUp() {
        userId = UUID.randomUUID();
        productId = UUID.randomUUID();
        cartEntity = new CartEntity(UUID.randomUUID(), userId);
        expectedCart = new Cart(cartEntity.getId(), userId, new ArrayList<>());
    }

    /**
     * T-12 UC-8: Artikel in den Warenkorb legen.
     * Prüft, ob ein neues Produkt dem Warenkorb hinzugefügt wird.
     */
    @Test
    @DisplayName("T-12: Artikel zum Warenkorb hinzufügen")
    void addQuantityToItem_AddNewItem_ReturnUpdatedCart() {
        when(repository.findByUserId(userId)).thenReturn(Optional.of(cartEntity));
        when(repository.save(any(CartEntity.class))).thenAnswer(i -> i.getArgument(0));
        when(mapper.toDomain(any(CartEntity.class))).thenReturn(expectedCart);
        Cart result = cartService.addQuantityToItem(userId, productId, 2);
        assertNotNull(result);
        ArgumentCaptor<CartEntity> captor = ArgumentCaptor.forClass(CartEntity.class);
        verify(repository).save(captor.capture());
        CartEntity savedEntity = captor.getValue();
        assertEquals(1, savedEntity.getItems().size());
        assertEquals(productId, savedEntity.getItems().get(0).getProductId());
        assertEquals(2, savedEntity.getItems().get(0).getQuantity());
    }

    /**
     * T-12 UC-8: Artikel in den Warenkorb legen.
     * Prüft, ob die Menge addiert wird, wenn das Produkt bereits existiert.
     */
    @Test
    @DisplayName("T-12: Menge addieren, wenn Artikel bereits im Warenkorb existiert")
    void addQuantityToItem_ExistingItem_IncreaseQuantity() {
        CartItemEntity existingItem = new CartItemEntity(UUID.randomUUID(), productId, 3);
        cartEntity.addItem(existingItem);
        when(repository.findByUserId(userId)).thenReturn(Optional.of(cartEntity));
        when(repository.save(any(CartEntity.class))).thenAnswer(i -> i.getArgument(0));
        when(mapper.toDomain(any(CartEntity.class))).thenReturn(expectedCart);
        cartService.addQuantityToItem(userId, productId, 2);
        ArgumentCaptor<CartEntity> captor = ArgumentCaptor.forClass(CartEntity.class);
        verify(repository).save(captor.capture());
        CartEntity savedEntity = captor.getValue();
        assertEquals(1, savedEntity.getItems().size());
        assertEquals(5, savedEntity.getItems().get(0).getQuantity());
    }

    /**
     * T-14 UC-9: Artikel aus dem Warenkorb entfernen.
     */
    @Test
    @DisplayName("T-14: Artikel erfolgreich aus dem Warenkorb entfernen")
    void removeItem_ExistingItem_ReturnUpdatedCart() {
        CartItemEntity item = new CartItemEntity(UUID.randomUUID(), productId, 2);
        cartEntity.addItem(item);
        when(repository.findByUserId(userId)).thenReturn(Optional.of(cartEntity));
        when(repository.save(any(CartEntity.class))).thenAnswer(i -> i.getArgument(0));
        when(mapper.toDomain(any(CartEntity.class))).thenReturn(expectedCart);
        Cart result = cartService.removeItem(userId, productId);
        assertNotNull(result);
        ArgumentCaptor<CartEntity> captor = ArgumentCaptor.forClass(CartEntity.class);
        verify(repository).save(captor.capture());
        assertTrue(captor.getValue().getItems().isEmpty());
    }

    /**
     * T-14 UC-9 (Fehlerfall): Artikel entfernen, wenn Warenkorb nicht existiert.
     */
    @Test
    @DisplayName("T-14: Exception werfen, wenn Warenkorb beim Entfernen nicht gefunden wird")
    void removeItem_CartDoesNotExist_ThrowResourceNotFoundException() {
        when(repository.findByUserId(userId)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class,
                () -> cartService.removeItem(userId, productId));
        verify(repository, never()).save(any());
    }

    /**
     * T-15 UC-10: Artikelstückzahl einstellen.
     */
    @Test
    @DisplayName("T-15: Exakte Artikelmenge überschreiben")
    void setExactQuantity_ExistingItem_UpdateQuantity() {
        CartItemEntity item = new CartItemEntity(UUID.randomUUID(), productId, 2);
        cartEntity.addItem(item);
        when(repository.findByUserId(userId)).thenReturn(Optional.of(cartEntity));
        when(repository.save(any(CartEntity.class))).thenAnswer(i -> i.getArgument(0));
        when(mapper.toDomain(any(CartEntity.class))).thenReturn(expectedCart);
        cartService.setExactQuantity(userId, productId, 10);
        ArgumentCaptor<CartEntity> captor = ArgumentCaptor.forClass(CartEntity.class);
        verify(repository).save(captor.capture());
        assertEquals(10, captor.getValue().getItems().get(0).getQuantity());
    }

    /**
     * T-17 UC-11: Warenkorb einsehen (mit vorhandenen Artikeln).
     */
    @Test
    @DisplayName("T-17: Gefüllten Warenkorb abrufen")
    void getCartByUserId_CartExists_ReturnCart() {
        when(repository.findByUserId(userId)).thenReturn(Optional.of(cartEntity));
        when(mapper.toDomain(cartEntity)).thenReturn(expectedCart);
        Cart result = cartService.getCartByUserId(userId);
        assertEquals(expectedCart, result);
    }
/**
 * T-18 UC-11: Warenkorb einsehen (leerer Warenkorb).
 */
    @Test
    @DisplayName("T-18: Leeren Warenkorb initialisieren und abrufen, wenn noch keiner existiert")
    void getCartByUserId_CartDoesNotExist_ReturnEmptyCart() {
        when(repository.findByUserId(userId)).thenReturn(Optional.empty());
        when(mapper.toDomain(any(CartEntity.class))).thenReturn(expectedCart);
        Cart result = cartService.getCartByUserId(userId);
        assertNotNull(result);verify(mapper).toDomain(argThat((CartEntity entity) -> entity.getItems().isEmpty()));
    }
}