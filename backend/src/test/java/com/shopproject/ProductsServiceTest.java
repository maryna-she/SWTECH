package com.shopproject;

import com.shopproject.exception.ResourceInUseException;
import com.shopproject.exception.ResourceNotFoundException;
import com.shopproject.products.*;
import com.shopproject.review.ReviewRepository;
import com.shopproject.user.model.User;
import com.shopproject.user.model.UserRole;
import com.shopproject.user.service.AuthService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Pageable;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

/**
 * Unit-Tests für den ProductsService.
 * Aktualisiert für die Unterstützung von Bewertungen (ReviewRepository) und Delete-Funktionalität.
 */
@ExtendWith(MockitoExtension.class)
class ProductsServiceTest {

    @Mock
    private ProductsRepository repository;

    @Mock
    private ReviewRepository reviewRepository;

    @Mock
    private ProductMapper mapper;

    @Mock
    private AuthService authService;

    @InjectMocks
    private ProductsService productsService;

    private final String authHeader = "Bearer test-token";
    private User adminUser;
    private User customerUser;
    private Product validProduct;
    private ProductEntity productEntity;
    private UUID productId;

    @BeforeEach
    void setUp() {
        productId = UUID.randomUUID();

        adminUser = new User(
                UUID.randomUUID(), "Admin", "User", "admin@test.de", UserRole.ADMIN, false, ""
        );

        customerUser = new User(
                UUID.randomUUID(), "Customer", "User", "customer@test.de", UserRole.CUSTOMER, false, ""
        );

        validProduct = new Product(
                productId, "Test Product", "Test Produkt", "Description", "Beschreibung",
                BigDecimal.valueOf(100), 10, List.of("Category"), List.of("URL"),
                List.of("Detail"), List.of("Detail De"), 4.5, 2L
        );

        productEntity = new ProductEntity(
                productId, "Test Product", "Description", BigDecimal.valueOf(100), 10
        );
    }

    // --- getProductById Tests ---

    @Test
    void getProductById_ProductExists_ReturnsProductWithRatings() {
        when(repository.findById(productId)).thenReturn(Optional.of(productEntity));
        when(reviewRepository.averageRatingByProductId(productId)).thenReturn(4.5);
        when(reviewRepository.countByProductId(productId)).thenReturn(2L);
        when(mapper.toDomain(productEntity, 4.5, 2L)).thenReturn(validProduct);

        Product result = productsService.getProductById(productId);

        assertEquals(validProduct, result);
        verify(mapper).toDomain(productEntity, 4.5, 2L);
    }

    @Test
    void getProductById_ProductDoesNotExist_ThrowsException() {
        when(repository.findById(productId)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> productsService.getProductById(productId));
    }

    // --- searchAllByFilter Tests ---

    @Test
    void searchAllByFilter_AppliesDefaultPagination_AndMapsRatings() {
        ProductSearchFilter filter = new ProductSearchFilter(null, null, null);
        when(repository.searchAllByFilter(eq(null), any(Pageable.class)))
                .thenReturn(List.of(productEntity));
        when(reviewRepository.aggregateRatings()).thenReturn(List.of()); // Simuliere keine Bewertungen
        when(mapper.toDomain(productEntity, null, 0L)).thenReturn(validProduct);

        List<Product> result = productsService.searchAllByFilter(filter);

        assertEquals(1, result.size());

        // Verify default pagination (size 16, page 0)
        ArgumentCaptor<Pageable> pageableCaptor = ArgumentCaptor.forClass(Pageable.class);
        verify(repository).searchAllByFilter(eq(null), pageableCaptor.capture());
        assertEquals(16, pageableCaptor.getValue().getPageSize());
        assertEquals(0, pageableCaptor.getValue().getPageNumber());
    }

    // --- createProduct Tests ---

    @Test
    void createProduct_ValidDataAndAdmin_SavesProductAndReturnsDomain() {
        when(authService.getCurrentUser(authHeader)).thenReturn(adminUser);
        when(repository.existsByNameIgnoreCase(validProduct.name())).thenReturn(false);
        when(mapper.toEntity(validProduct)).thenReturn(productEntity);
        when(repository.save(any(ProductEntity.class))).thenReturn(productEntity);

        // Mock toDomainWithRatings calls
        when(reviewRepository.averageRatingByProductId(productId)).thenReturn(null);
        when(reviewRepository.countByProductId(productId)).thenReturn(0L);
        when(mapper.toDomain(productEntity, null, 0L)).thenReturn(validProduct);

        Product result = productsService.createProduct(authHeader, validProduct);

        assertNotNull(result);
        verify(repository).save(productEntity);
    }

    // --- updateProduct Tests ---

    @Test
    void updateProduct_ValidDataAndAdmin_UpdatesProductAndStructuredFields() {
        when(authService.getCurrentUser(authHeader)).thenReturn(adminUser);
        when(repository.findById(productId)).thenReturn(Optional.of(productEntity));
        when(repository.existsByNameIgnoreCaseAndIdNot(validProduct.name(), productId)).thenReturn(false);
        when(repository.save(any(ProductEntity.class))).thenReturn(productEntity);

        // Mock toDomainWithRatings calls
        when(reviewRepository.averageRatingByProductId(productId)).thenReturn(4.5);
        when(reviewRepository.countByProductId(productId)).thenReturn(2L);
        when(mapper.toDomain(productEntity, 4.5, 2L)).thenReturn(validProduct);

        Product result = productsService.updateProduct(authHeader, productId, validProduct);

        assertNotNull(result);
        verify(mapper).applyStructuredFields(productEntity, validProduct);
        verify(repository).save(productEntity);
    }

    // --- deleteProduct Tests ---

    @Test
    void deleteProduct_AdminAndProductExists_DeletesSuccessfully() {
        when(authService.getCurrentUser(authHeader)).thenReturn(adminUser);
        when(repository.existsById(productId)).thenReturn(true);

        productsService.deleteProduct(authHeader, productId);

        verify(repository).deleteById(productId);
        verify(repository).flush();
    }

    @Test
    void deleteProduct_NotAdmin_ThrowsForbidden() {
        when(authService.getCurrentUser(authHeader)).thenReturn(customerUser);

        assertThrows(ResponseStatusException.class, () -> productsService.deleteProduct(authHeader, productId));
        verify(repository, never()).deleteById(any());
    }

    @Test
    void deleteProduct_ProductDoesNotExist_ThrowsNotFound() {
        when(authService.getCurrentUser(authHeader)).thenReturn(adminUser);
        when(repository.existsById(productId)).thenReturn(false);

        assertThrows(ResourceNotFoundException.class, () -> productsService.deleteProduct(authHeader, productId));
    }

    @Test
    void deleteProduct_ProductInUse_ThrowsResourceInUseException() {
        when(authService.getCurrentUser(authHeader)).thenReturn(adminUser);
        when(repository.existsById(productId)).thenReturn(true);
        doThrow(DataIntegrityViolationException.class).when(repository).deleteById(productId);

        assertThrows(ResourceInUseException.class, () -> productsService.deleteProduct(authHeader, productId));
    }
}