package com.ingeniumdrives.product;

import com.ingeniumdrives.audit.AuditService;
import com.ingeniumdrives.category.ProductCategory;
import com.ingeniumdrives.category.ProductCategoryRepository;
import com.ingeniumdrives.common.AppException;
import com.ingeniumdrives.common.PageResponse;
import com.ingeniumdrives.inventory.Inventory;
import com.ingeniumdrives.inventory.InventoryRepository;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final ProductCategoryRepository categoryRepository;
    private final InventoryRepository inventoryRepository;
    private final AuditService auditService;

    @Transactional(readOnly = true)
    public PageResponse<ProductDto.ProductCard> searchProducts(
            String q,
            String categorySlug,
            String series,
            String motorType,
            String voltage,
            String gearRatio,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            boolean includeUnpublished,
            String sortBy,
            int page,
            int size
    ) {
        Sort sort = switch (sortBy == null ? "featured" : sortBy) {
            case "price_asc" -> Sort.by(Sort.Direction.ASC, "basePrice");
            case "price_desc" -> Sort.by(Sort.Direction.DESC, "basePrice");
            case "name_asc" -> Sort.by(Sort.Direction.ASC, "name");
            case "newest" -> Sort.by(Sort.Direction.DESC, "createdAt");
            default -> Sort.by(Sort.Direction.DESC, "featured").and(Sort.by(Sort.Direction.ASC, "name"));
        };
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 60), sort);

        Specification<Product> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (!includeUnpublished) {
                predicates.add(cb.isTrue(root.get("published")));
            }
            if (q != null && !q.isBlank()) {
                String pattern = "%" + q.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("name")), pattern),
                        cb.like(cb.lower(root.get("sku")), pattern),
                        cb.like(cb.lower(root.get("shortDescription")), pattern),
                        cb.like(cb.lower(root.get("series")), pattern)
                ));
            }
            if (categorySlug != null && !categorySlug.isBlank()) {
                predicates.add(cb.equal(root.get("category").get("slug"), categorySlug));
            }
            if (series != null && !series.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("series")), series.toLowerCase()));
            }
            if (motorType != null && !motorType.isBlank()) {
                predicates.add(cb.like(cb.lower(root.get("motorType")), "%" + motorType.toLowerCase() + "%"));
            }
            if (voltage != null && !voltage.isBlank()) {
                predicates.add(cb.like(cb.lower(root.get("voltageV")), "%" + voltage.toLowerCase() + "%"));
            }
            if (gearRatio != null && !gearRatio.isBlank()) {
                predicates.add(cb.like(cb.lower(root.get("gearRatio")), "%" + gearRatio.toLowerCase() + "%"));
            }
            if (minPrice != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("basePrice"), minPrice));
            }
            if (maxPrice != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("basePrice"), maxPrice));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<Product> result = productRepository.findAll(spec, pageable);
        return PageResponse.from(result.map(this::toCard));
    }

    @Transactional(readOnly = true)
    public List<ProductDto.ProductCard> getFeaturedProducts() {
        return productRepository.findByPublishedTrueAndFeaturedTrueOrderByIdAsc()
                .stream().map(this::toCard).toList();
    }

    @Transactional(readOnly = true)
    public ProductDto.ProductDetail getBySlug(String slug) {
        Product product = productRepository.findBySlug(slug)
                .orElseThrow(() -> AppException.notFound("Product not found"));
        return toDetail(product);
    }

    @Transactional
    public ProductDto.ProductDetail createProduct(ProductDto.UpsertProductRequest req, String actor) {
        if (productRepository.findBySku(req.getSku()).isPresent()) {
            throw AppException.conflict("SKU already exists: " + req.getSku());
        }
        ProductCategory category = categoryRepository.findById(req.getCategoryId())
                .orElseThrow(() -> AppException.notFound("Category not found"));

        Product product = Product.builder()
                .category(category)
                .name(req.getName().trim())
                .slug(req.getSlug().trim().toLowerCase())
                .sku(req.getSku().trim().toUpperCase())
                .shortDescription(req.getShortDescription())
                .description(req.getDescription())
                .basePrice(req.getBasePrice())
                .series(req.getSeries())
                .motorType(req.getMotorType())
                .voltageV(req.getVoltageV())
                .rpmRange(req.getRpmRange())
                .torqueRating(req.getTorqueRating())
                .powerRating(req.getPowerRating())
                .gearRatio(req.getGearRatio())
                .shaftConfig(req.getShaftConfig())
                .featured(req.isFeatured())
                .published(req.isPublished())
                .isDemoData(req.isDemoData())
                .build();

        if (req.getPrimaryImageUrl() != null && !req.getPrimaryImageUrl().isBlank()) {
            product.getImages().add(ProductImage.builder()
                    .product(product)
                    .imageUrl(req.getPrimaryImageUrl())
                    .altText(req.getName())
                    .primaryImage(true)
                    .displayOrder(1)
                    .build());
        }

        Product saved = productRepository.save(product);
        inventoryRepository.save(Inventory.builder()
                .product(saved)
                .quantityAvailable(req.getStockQuantity() == null ? 0 : req.getStockQuantity())
                .availabilityStatus(req.getAvailabilityStatus() == null ? "IN_STOCK" : req.getAvailabilityStatus())
                .build());

        auditService.log(actor, "CREATE_PRODUCT", "PRODUCT", String.valueOf(saved.getId()),
                "Created product " + saved.getSku());
        return toDetail(saved);
    }

    @Transactional
    public ProductDto.ProductDetail updateProduct(Long id, ProductDto.UpsertProductRequest req, String actor) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> AppException.notFound("Product not found"));
        ProductCategory category = categoryRepository.findById(req.getCategoryId())
                .orElseThrow(() -> AppException.notFound("Category not found"));

        product.setCategory(category);
        product.setName(req.getName().trim());
        product.setSlug(req.getSlug().trim().toLowerCase());
        product.setSku(req.getSku().trim().toUpperCase());
        product.setShortDescription(req.getShortDescription());
        product.setDescription(req.getDescription());
        product.setBasePrice(req.getBasePrice());
        product.setSeries(req.getSeries());
        product.setMotorType(req.getMotorType());
        product.setVoltageV(req.getVoltageV());
        product.setRpmRange(req.getRpmRange());
        product.setTorqueRating(req.getTorqueRating());
        product.setPowerRating(req.getPowerRating());
        product.setGearRatio(req.getGearRatio());
        product.setShaftConfig(req.getShaftConfig());
        product.setFeatured(req.isFeatured());
        product.setPublished(req.isPublished());
        product.setDemoData(req.isDemoData());

        Product saved = productRepository.save(product);
        if (req.getStockQuantity() != null || req.getAvailabilityStatus() != null) {
            Inventory inv = inventoryRepository.findByProductId(saved.getId())
                    .orElseGet(() -> Inventory.builder().product(saved).build());
            if (req.getStockQuantity() != null) inv.setQuantityAvailable(req.getStockQuantity());
            if (req.getAvailabilityStatus() != null) inv.setAvailabilityStatus(req.getAvailabilityStatus());
            inventoryRepository.save(inv);
        }

        auditService.log(actor, "UPDATE_PRODUCT", "PRODUCT", String.valueOf(saved.getId()),
                "Updated product " + saved.getSku());
        return toDetail(saved);
    }

    @Transactional
    public void archiveProduct(Long id, String actor) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> AppException.notFound("Product not found"));
        product.setPublished(false);
        productRepository.save(product);
        auditService.log(actor, "ARCHIVE_PRODUCT", "PRODUCT", String.valueOf(id),
                "Archived product " + product.getSku());
    }

    public ProductDto.ProductCard toCard(Product p) {
        Inventory inv = inventoryRepository.findByProductId(p.getId()).orElse(null);
        String img = p.getImages().stream()
                .filter(ProductImage::isPrimaryImage)
                .map(ProductImage::getImageUrl)
                .findFirst()
                .orElseGet(() -> p.getImages().isEmpty() ? p.getCategory().getImageUrl() : p.getImages().get(0).getImageUrl());

        return ProductDto.ProductCard.builder()
                .id(p.getId())
                .categoryId(p.getCategory().getId())
                .categoryName(p.getCategory().getName())
                .categorySlug(p.getCategory().getSlug())
                .name(p.getName())
                .slug(p.getSlug())
                .sku(p.getSku())
                .shortDescription(p.getShortDescription())
                .basePrice(p.getBasePrice())
                .currency(p.getCurrency())
                .series(p.getSeries())
                .motorType(p.getMotorType())
                .voltageV(p.getVoltageV())
                .torqueRating(p.getTorqueRating())
                .gearRatio(p.getGearRatio())
                .primaryImageUrl(img)
                .availabilityStatus(inv == null ? "IN_STOCK" : inv.getAvailabilityStatus())
                .stockAvailable(inv == null ? 0 : Math.max(inv.getQuantityAvailable() - inv.getQuantityReserved(), 0))
                .featured(p.isFeatured())
                .published(p.isPublished())
                .demoData(p.isDemoData())
                .build();
    }

    private ProductDto.ProductDetail toDetail(Product p) {
        Inventory inv = inventoryRepository.findByProductId(p.getId()).orElse(null);
        List<ProductDto.ProductCard> related = productRepository
                .findByCategoryIdAndPublishedTrueAndIdNot(p.getCategory().getId(), p.getId())
                .stream().limit(4).map(this::toCard).toList();

        return ProductDto.ProductDetail.builder()
                .id(p.getId())
                .categoryId(p.getCategory().getId())
                .categoryName(p.getCategory().getName())
                .categorySlug(p.getCategory().getSlug())
                .name(p.getName())
                .slug(p.getSlug())
                .sku(p.getSku())
                .shortDescription(p.getShortDescription())
                .description(p.getDescription())
                .basePrice(p.getBasePrice())
                .currency(p.getCurrency())
                .series(p.getSeries())
                .motorType(p.getMotorType())
                .voltageV(p.getVoltageV())
                .rpmRange(p.getRpmRange())
                .torqueRating(p.getTorqueRating())
                .powerRating(p.getPowerRating())
                .gearRatio(p.getGearRatio())
                .shaftConfig(p.getShaftConfig())
                .datasheetUrl(p.getDatasheetUrl())
                .cadUrl(p.getCadUrl())
                .featured(p.isFeatured())
                .published(p.isPublished())
                .demoData(p.isDemoData())
                .seoTitle(p.getSeoTitle())
                .seoDescription(p.getSeoDescription())
                .availabilityStatus(inv == null ? "IN_STOCK" : inv.getAvailabilityStatus())
                .stockAvailable(inv == null ? 0 : Math.max(inv.getQuantityAvailable() - inv.getQuantityReserved(), 0))
                .leadTimeDays(inv == null ? 7 : inv.getLeadTimeDays())
                .images(p.getImages().stream().map(i -> ProductDto.ImageDto.builder()
                        .id(i.getId()).imageUrl(i.getImageUrl()).altText(i.getAltText()).primary(i.isPrimaryImage()).build()).toList())
                .variants(p.getVariants().stream().map(v -> ProductDto.VariantDto.builder()
                        .id(v.getId()).variantName(v.getVariantName()).sku(v.getSku())
                        .priceDelta(v.getPriceDelta()).stockQuantity(v.getStockQuantity()).attributeJson(v.getAttributeJson()).build()).toList())
                .specifications(p.getSpecifications().stream().map(s -> ProductDto.SpecDto.builder()
                        .id(s.getId()).specGroup(s.getSpecGroup()).specKey(s.getSpecKey())
                        .specValue(s.getSpecValue()).unit(s.getUnit()).filterable(s.isFilterable()).build()).toList())
                .relatedProducts(related)
                .build();
    }
}
