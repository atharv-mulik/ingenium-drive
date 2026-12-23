package com.ingeniumdrives.product;

import com.ingeniumdrives.category.ProductCategory;
import com.ingeniumdrives.common.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "products")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Product extends BaseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "category_id", nullable = false)
    private ProductCategory category;

    @Column(nullable = false, length = 200)
    private String name;

    @Column(nullable = false, unique = true, length = 220)
    private String slug;

    @Column(nullable = false, unique = true, length = 80)
    private String sku;

    @Column(name = "short_description", length = 500)
    private String shortDescription;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "base_price", nullable = false, precision = 12, scale = 2)
    private BigDecimal basePrice;

    @Column(nullable = false, length = 10)
    @Builder.Default
    private String currency = "INR";

    private String series;
    @Column(name = "motor_type")
    private String motorType;
    @Column(name = "voltage_v")
    private String voltageV;
    @Column(name = "rpm_range")
    private String rpmRange;
    @Column(name = "torque_rating")
    private String torqueRating;
    @Column(name = "power_rating")
    private String powerRating;
    @Column(name = "gear_ratio")
    private String gearRatio;
    @Column(name = "shaft_config")
    private String shaftConfig;
    @Column(name = "datasheet_url")
    private String datasheetUrl;
    @Column(name = "cad_url")
    private String cadUrl;

    @Builder.Default
    private boolean featured = false;
    @Builder.Default
    private boolean published = true;
    @Column(name = "is_demo_data")
    @Builder.Default
    private boolean isDemoData = true;

    @Column(name = "seo_title")
    private String seoTitle;
    @Column(name = "seo_description")
    private String seoDescription;

    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("displayOrder ASC")
    @Builder.Default
    private List<ProductImage> images = new ArrayList<>();

    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<ProductVariant> variants = new ArrayList<>();

    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("displayOrder ASC")
    @Builder.Default
    private List<ProductSpecification> specifications = new ArrayList<>();
}
