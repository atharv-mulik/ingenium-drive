package com.ingeniumdrives.industry;

import com.ingeniumdrives.common.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "industries")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Industry extends BaseEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 120)
    private String name;
    @Column(nullable = false, unique = true, length = 140)
    private String slug;
    @Column(length = 500)
    private String summary;
    @Column(columnDefinition = "TEXT")
    private String description;
    @Column(columnDefinition = "TEXT")
    private String applications;
    @Column(name = "image_url", length = 500)
    private String imageUrl;
    @Column(name = "display_order", nullable = false)
    @Builder.Default
    private int displayOrder = 0;
    @Column(nullable = false)
    @Builder.Default
    private boolean active = true;
}
