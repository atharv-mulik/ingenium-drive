package com.ingeniumdrives.product;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {
    Optional<Product> findBySlug(String slug);
    Optional<Product> findBySku(String sku);
    List<Product> findByPublishedTrueAndFeaturedTrueOrderByIdAsc();
    List<Product> findByCategoryIdAndPublishedTrueAndIdNot(Long categoryId, Long id);
}
