/**
 * @file ProductsService.java
 * @author Nazar Buzyl
 * @institution Hochschule Bremen
 * @project Online-Shop Projekt (SWSYS Sommersemester 2026)
 * @date 2026-07-03
 */
package com.shopproject.products;

import com.shopproject.exception.ResourceAlreadyExistsException;
import com.shopproject.exception.ResourceNotFoundException;
import com.shopproject.user.model.User;
import com.shopproject.user.model.UserRole;
import com.shopproject.user.service.AuthService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

/**
 * Die Geschäftslogikschicht (Service Layer).
 * Orchestriert die Datenabfrage über das Repository, wendet Geschäftsregeln an und
 * nutzt den Mapper, um Datenbank-Entitäten in DTOs umzuwandeln, bevor sie an den Controller übergeben werden.
 */
@Service
public class ProductsService {
    private static final Logger log = LoggerFactory.getLogger(ProductsService.class);
    private final ProductsRepository repository;
    private final ProductMapper mapper;
    private final AuthService authService;

    public ProductsService(ProductsRepository repository, ProductMapper mapper, AuthService authService) {
        this.repository = repository;
        this.mapper = mapper;
        this.authService = authService;
    }

    public Product getProductById(UUID id) {
        ProductEntity productEntity = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Not found product by id = " + id));

        return mapper.toDomain(productEntity);
    }

    public List<Product> searchAllByFilter(ProductSearchFilter filter) {
        int pageSize = filter.pageSize() != null
                ? filter.pageSize() : 16;
        int pageNumber = filter.pageNumber() != null
                ? filter.pageNumber() : 0;

        Pageable pageable = Pageable
                .ofSize(pageSize)
                .withPage(pageNumber);

        List<ProductEntity> allEntities = repository.searchAllByFilter(
                filter.name(),
                pageable
        );

        return allEntities.stream()
                .map(mapper::toDomain)
                .toList();
    }

    private void requireAdmin(String authHeader) {
        User user = authService.getCurrentUser(authHeader);

        if (user.role() != UserRole.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admin role required");
        }
    }

    public Product createProduct(String authHeader, Product product) {
        requireAdmin(authHeader);
        validateProduct(product);

        if (repository.existsByNameIgnoreCase(product.name())) {
            throw new ResourceAlreadyExistsException(
                    "Product already exists with name: " + product.name()
            );
        }

        ProductEntity entity = mapper.toEntity(product);
        ProductEntity savedEntity = repository.save(entity);

        return mapper.toDomain(savedEntity);
    }

    public Product updateProduct(String authHeader, UUID id, Product product) {
        requireAdmin(authHeader);
        validateProduct(product);

        ProductEntity existingProduct = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Not found product by id = " + id));

        if (repository.existsByNameIgnoreCaseAndIdNot(product.name(), id)) {
            throw new ResourceAlreadyExistsException(
                    "Product already exists with name: " + product.name()
            );
        }

        existingProduct.setName(product.name());
        existingProduct.setDescription(product.description());
        existingProduct.setPrice(product.price());
        existingProduct.setStockQuantity(product.stockQuantity());

        ProductEntity savedEntity = repository.save(existingProduct);

        return mapper.toDomain(savedEntity);
    }

    public Product updateStock(String authHeader, UUID id, Integer stockQuantity) {
        requireAdmin(authHeader);

        if (stockQuantity == null || stockQuantity < 0) {
            throw new IllegalArgumentException("Stock quantity must be 0 or greater");
        }

        ProductEntity existingProduct = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Not found product by id = " + id));

        existingProduct.setStockQuantity(stockQuantity);

        ProductEntity savedEntity = repository.save(existingProduct);

        return mapper.toDomain(savedEntity);
    }

    private void validateProduct(Product product) {
        if (product.name() == null || product.name().isBlank()) {
            throw new IllegalArgumentException("Product name is required");
        }

        if (product.price() == null || product.price().signum() <= 0) {
            throw new IllegalArgumentException("Product price must be greater than 0");
        }

        if (product.stockQuantity() == null || product.stockQuantity() < 0) {
            throw new IllegalArgumentException("Stock quantity must be 0 or greater");
        }
    }
}
