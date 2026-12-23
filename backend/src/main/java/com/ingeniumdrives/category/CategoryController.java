package com.ingeniumdrives.category;

import com.ingeniumdrives.common.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final ProductCategoryRepository categoryRepository;

    @GetMapping
    @Cacheable("categories")
    public ApiResponse<List<ProductCategory>> getAll() {
        return ApiResponse.ok(categoryRepository.findByActiveTrueOrderByDisplayOrderAsc());
    }
}
