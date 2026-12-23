package com.ingeniumdrives.product;

import com.ingeniumdrives.common.ApiResponse;
import com.ingeniumdrives.common.AppException;
import com.ingeniumdrives.user.AuthService;
import com.ingeniumdrives.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/saved-products")
@RequiredArgsConstructor
public class SavedProductController {

    private final SavedProductRepository savedProductRepository;
    private final ProductRepository productRepository;
    private final ProductService productService;
    private final AuthService authService;

    @GetMapping
    public ApiResponse<List<ProductDto.ProductCard>> list(Authentication auth) {
        User user = authService.getCurrentUser(auth.getName());
        return ApiResponse.ok(savedProductRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(sp -> productService.toCard(sp.getProduct())).toList());
    }

    @PostMapping("/{productId}")
    @Transactional
    public ApiResponse<String> save(@PathVariable Long productId, Authentication auth) {
        User user = authService.getCurrentUser(auth.getName());
        if (savedProductRepository.findByUserIdAndProductId(user.getId(), productId).isEmpty()) {
            Product product = productRepository.findById(productId)
                    .orElseThrow(() -> AppException.notFound("Product not found"));
            savedProductRepository.save(SavedProduct.builder().user(user).product(product).build());
        }
        return ApiResponse.ok("Product saved", "SAVED");
    }

    @DeleteMapping("/{productId}")
    @Transactional
    public ApiResponse<String> remove(@PathVariable Long productId, Authentication auth) {
        User user = authService.getCurrentUser(auth.getName());
        savedProductRepository.deleteByUserIdAndProductId(user.getId(), productId);
        return ApiResponse.ok("Product removed from saved list", "REMOVED");
    }
}
