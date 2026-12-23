package com.ingeniumdrives.resource;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "site_contents")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class SiteContent {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "content_key", nullable = false, unique = true, length = 120)
    private String contentKey;
    @Column(length = 200)
    private String title;
    @Column(columnDefinition = "TEXT")
    private String body;
    @Column(length = 80)
    private String section;
    @Column(name = "updated_at", nullable = false)
    @Builder.Default
    private Instant updatedAt = Instant.now();
}
