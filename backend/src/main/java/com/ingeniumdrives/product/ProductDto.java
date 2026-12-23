package com.ingeniumdrives.product;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

public class ProductDto {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProductCard {
        private Long id;
        private Long categoryId;
        private String categoryName;
        private String categorySlug;
        private String name;
        private String slug;
        private String sku;
        private String shortDescription;
        private BigDecimal basePrice;
        private String currency;
        private String series;
        private String motorType;
        private String voltageV;
        private String torqueRating;
        private String gearRatio;
        private String primaryImageUrl;
        private String availabilityStatus;
        private int stockAvailable;
        private boolean featured;
        private boolean published;
        private boolean demoData;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProductDetail {
        private Long id;
        private Long categoryId;
        private String categoryName;
        private String categorySlug;
        private String name;
        private String slug;
        private String sku;
        private String shortDescription;
        private String description;
        private BigDecimal basePrice;
        private String currency;
        private String series;
        private String motorType;
        private String voltageV;
        private String rpmRange;
        private String torqueRating;
        private String powerRating;
        private String gearRatio;
        private String shaftConfig;
        private String datasheetUrl;
        private String cadUrl;
        private boolean featured;
        private boolean published;
        private boolean demoData;
        private String seoTitle;
        private String seoDescription;
        private String availabilityStatus;
        private int stockAvailable;
        private int leadTimeDays;
        private List<ImageDto> images;
        private List<VariantDto> variants;
        private List<SpecDto> specifications;
        private List<ProductCard> relatedProducts;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ImageDto {
        private Long id;
        private String imageUrl;
        private String altText;
        private boolean primary;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class VariantDto {
        private Long id;
        private String variantName;
        private String sku;
        private BigDecimal priceDelta;
        private int stockQuantity;
        private String attributeJson;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SpecDto {
        private Long id;
        private String specGroup;
        private String specKey;
        private String specValue;
        private String unit;
        private boolean filterable;
    }

    @Data
    public static class UpsertProductRequest {
        @NotNull
        private Long categoryId;
        @NotBlank
        private String name;
        @NotBlank
        private String slug;
        @NotBlank
        private String sku;
        private String shortDescription;
        private String description;
        @NotNull
        @DecimalMin("0.00")
        private BigDecimal basePrice;
        private String series;
        private String motorType;
        private String voltageV;
        private String rpmRange;
        private String torqueRating;
        private String powerRating;
        private String gearRatio;
        private String shaftConfig;
        private String primaryImageUrl;
        private boolean featured;
        private boolean published = true;
        private boolean demoData;
        private Integer stockQuantity = 10;
        private String availabilityStatus = "IN_STOCK";
    }
}
