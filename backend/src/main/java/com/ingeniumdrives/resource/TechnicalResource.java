package com.ingeniumdrives.resource;

import com.ingeniumdrives.common.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "resources")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class TechnicalResource extends BaseEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 200)
    private String title;
    @Column(nullable = false, length = 60)
    private String category;
    @Column(length = 500)
    private String description;
    @Column(name = "file_url", length = 500)
    private String fileUrl;
    @Column(name = "file_type", length = 30)
    private String fileType;
    @Column(name = "file_size_label", length = 40)
    private String fileSizeLabel;
    @Column(name = "related_product_sku", length = 80)
    private String relatedProductSku;
    @Column(name = "is_demo_data", nullable = false)
    @Builder.Default
    private boolean demoData = true;
    @Column(nullable = false)
    @Builder.Default
    private boolean published = true;
}
