/**
 * @file ProductMapper.java
 * @author Nazar Buzyl
 * @institution Hochschule Bremen
 * @project Online-Shop Projekt (SWSYS Sommersemester 2026)
 * @date 2026-07-03
 */
package com.shopproject.products;

import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.List;

/**
 * Konvertiert Daten zwischen dem Datenbankmodell (ProductEntity) und dem DTO (Product).
 * Trennt die Datenbanklogik strikt von der Geschäftslogik, indem Objekte für die
 * jeweilige Schicht passend umgewandelt werden.
 */
@Component
public class ProductMapper {

    public Product toDomain(ProductEntity productEntity, Double averageRating, long reviewCount) {
        return new Product(
                productEntity.getId(),
                productEntity.getName(),
                productEntity.getNameDe(),
                productEntity.getDescription(),
                productEntity.getDescriptionDe(),
                productEntity.getPrice(),
                productEntity.getStockQuantity(),
                split(productEntity.getCategories(), ","),
                split(productEntity.getImageUrls(), "\n"),
                split(productEntity.getDetailsEn(), "\n"),
                split(productEntity.getDetailsDe(), "\n"),
                averageRating,
                reviewCount
        );
    }

    public ProductEntity toEntity(Product product) {
        ProductEntity entity = new ProductEntity(
                product.id(),
                product.name(),
                product.description(),
                product.price(),
                product.stockQuantity()
        );
        applyStructuredFields(entity, product);
        return entity;
    }

    // Copies the bilingual + list fields from the DTO onto an entity (used by create and update).
    public void applyStructuredFields(ProductEntity entity, Product product) {
        entity.setNameDe(product.nameDe());
        entity.setDescriptionDe(product.descriptionDe());
        entity.setCategories(join(product.categories(), ","));
        entity.setImageUrls(join(product.imageUrls(), "\n"));
        entity.setDetailsEn(join(product.detailsEn(), "\n"));
        entity.setDetailsDe(join(product.detailsDe(), "\n"));
    }

    private List<String> split(String value, String delimiter) {
        if (value == null || value.isBlank()) {
            return List.of();
        }
        return Arrays.stream(value.split(java.util.regex.Pattern.quote(delimiter)))
                .map(String::trim)
                .filter(s -> !s.isBlank())
                .toList();
    }

    private String join(List<String> values, String delimiter) {
        if (values == null || values.isEmpty()) {
            return null;
        }
        return values.stream()
                .map(String::trim)
                .filter(s -> !s.isBlank())
                .reduce((a, b) -> a + delimiter + b)
                .orElse(null);
    }
}
