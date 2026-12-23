package com.ingeniumdrives.project;

import com.ingeniumdrives.common.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "projects")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Project extends BaseEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 200)
    private String title;
    @Column(nullable = false, unique = true, length = 220)
    private String slug;
    @Column(nullable = false, length = 120)
    private String application;
    @Column(columnDefinition = "TEXT")
    private String overview;
    @Column(columnDefinition = "TEXT")
    private String challenge;
    @Column(columnDefinition = "TEXT")
    private String solution;
    @Column(columnDefinition = "TEXT")
    private String specifications;
    @Column(name = "image_url", length = 500)
    private String imageUrl;
    @Column(name = "related_product_skus", length = 300)
    private String relatedProductSkus;
    @Column(name = "is_demo_data", nullable = false)
    @Builder.Default
    private boolean demoData = true;
    @Column(nullable = false)
    @Builder.Default
    private boolean published = true;
    @Column(name = "display_order", nullable = false)
    @Builder.Default
    private int displayOrder = 0;
}
