package com.ingeniumdrives.product;

import com.ingeniumdrives.common.ApiResponse;
import com.ingeniumdrives.common.PageResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/v1/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    @GetMapping
    public ApiResponse<PageResponse<ProductDto.ProductCard>> list(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String series,
            @RequestParam(required = false) String motorType,
            @RequestParam(required = false) String voltage,
            @RequestParam(required = false) String gearRatio,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(defaultValue = "featured") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size
    ) {
        return ApiResponse.ok(productService.searchProducts(
                q, category, series, motorType, voltage, gearRatio, minPrice, maxPrice, false, sort, page, size));
    }

    @GetMapping("/featured")
    public ApiResponse<List<ProductDto.ProductCard>> featured() {
        return ApiResponse.ok(productService.getFeaturedProducts());
    }

    @GetMapping("/{slug}")
    public ApiResponse<ProductDto.ProductDetail> detail(@PathVariable String slug) {
        return ApiResponse.ok(productService.getBySlug(slug));
    }
}
