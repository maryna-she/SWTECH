/**
 * @file ReviewEntity.java
 * @author Nazar Buzyl
 * @institution Hochschule Bremen
 * @project Online-Shop Projekt (SWSYS Sommersemester 2026)
 * @date 2026-07-03
 */
package com.shopproject.review;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "reviews")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ReviewEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(columnDefinition = "BINARY(16)")
    private UUID id;

    @Column(name = "product_id", nullable = false)
    private UUID productId;

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    // Anzeigename des Autors, zum Zeitpunkt der Bewertung gespeichert. Es gibt keinen
    // öffentlichen "Benutzer per ID"-Endpunkt, daher wird der Name mit der Bewertung
    // abgelegt, damit er auch bei fremden Bewertungen angezeigt werden kann.
    // (Bewusst ohne nullable=false, damit ddl-auto=update nicht an Altdaten scheitert.)
    @Column(name = "author_name")
    private String authorName;

    @Column(nullable = false)
    private Integer rating;

    // Optionale kurze Überschrift der Bewertung.
    @Column(columnDefinition = "TEXT")
    private String title;

    @Column(columnDefinition = "TEXT")
    private String comment;

    // Optionale angehängte Fotos als Data-URLs. LONGTEXT, weil ein Base64-kodiertes
    // Bild die 64-KB-Grenze eines TEXT-Feldes leicht überschreitet.
    @ElementCollection
    @CollectionTable(name = "review_photos", joinColumns = @JoinColumn(name = "review_id"))
    @Column(name = "photo", columnDefinition = "LONGTEXT")
    private List<String> photos = new ArrayList<>();

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public ReviewEntity(UUID id, UUID productId, UUID userId, String authorName,
                        Integer rating, String title, String comment, List<String> photos) {
        this.id = id;
        this.productId = productId;
        this.userId = userId;
        this.authorName = authorName;
        this.rating = rating;
        this.title = title;
        this.comment = comment;
        this.photos = photos != null ? new ArrayList<>(photos) : new ArrayList<>();
        this.createdAt = LocalDateTime.now();
    }

    // Wendet eine Bearbeitung auf die veränderbaren Felder an (createdAt bleibt fix).
    public void update(Integer rating, String title, String comment, List<String> photos) {
        this.rating = rating;
        this.title = title;
        this.comment = comment;
        this.photos.clear();
        if (photos != null) {
            this.photos.addAll(photos);
        }
    }
}
