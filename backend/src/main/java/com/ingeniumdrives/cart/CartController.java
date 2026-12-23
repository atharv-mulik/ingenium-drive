package com.ingeniumdrives.cart;

import com.ingeniumdrives.common.ApiResponse;
import com.ingeniumdrives.common.AppException;
import com.ingeniumdrives.inventory.Inventory;
import com.ingeniumdrives.inventory.InventoryRepository;
import com.ingeniumdrives.product.Product;
import com.ingeniumdrives.product.ProductRepository;
import com.ingeniumdrives.product.ProductVariant;
import com.ingeniumdrives.user.AuthService;
import com.ingeniumdrives.user.User;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/v1/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartRepository cartRepository;
    private final ProductRepository productRepository;
    private final InventoryRepository inventoryRepository;
    private final AuthService authService;

    @GetMapping
    @Transactional
    public ApiResponse<CartResponse> getCart(Authentication auth) {
        Cart cart = getOrCreateCart(auth.getName());
        return ApiResponse.ok(toResponse(cart));
    }

    @PostMapping("/items")
    @Transactional
    public ApiResponse<CartResponse> addItem(@Valid @RequestBody AddCartItemRequest req, Authentication auth) {
        Cart cart = getOrCreateCart(auth.getName());
        Product product = productRepository.findById(req.getProductId())
                .orElseThrow(() -> AppException.notFound("Product not found"));
        ProductVariant variant = null;
        if (req.getVariantId() != null) {
            variant = product.getVariants().stream()
                    .filter(v -> v.getId().equals(req.getVariantId()))
                    .findFirst()
                    .orElseThrow(() -> AppException.notFound("Variant not found"));
        }

        BigDecimal unitPrice = product.getBasePrice()
                .add(variant == null ? BigDecimal.ZERO : variant.getPriceDelta());

        final Long variantId = variant == null ? null : variant.getId();
        CartItem existing = cart.getItems().stream()
                .filter(i -> i.getProduct().getId().equals(product.getId())
                        && java.util.Objects.equals(i.getVariant() == null ? null : i.getVariant().getId(), variantId))
                .findFirst().orElse(null);

        int desiredQty = (existing == null ? 0 : existing.getQuantity()) + req.getQuantity();
        validateStock(product, variant, desiredQty);

        if (existing != null) {
            existing.setQuantity(desiredQty);
            existing.setUnitPrice(unitPrice);
        } else {
            cart.getItems().add(CartItem.builder()
                    .cart(cart)
                    .product(product)
                    .variant(variant)
                    .quantity(req.getQuantity())
                    .unitPrice(unitPrice)
                    .build());
        }
        return ApiResponse.ok("Item added to cart", toResponse(cartRepository.save(cart)));
    }

    @PatchMapping("/items/{itemId}")
    @Transactional
    public ApiResponse<CartResponse> updateItem(
            @PathVariable Long itemId,
            @Valid @RequestBody UpdateQtyRequest req,
            Authentication auth
    ) {
        Cart cart = getOrCreateCart(auth.getName());
        CartItem item = cart.getItems().stream()
                .filter(i -> i.getId().equals(itemId))
                .findFirst()
                .orElseThrow(() -> AppException.notFound("Cart item not found"));
        validateStock(item.getProduct(), item.getVariant(), req.getQuantity());
        item.setQuantity(req.getQuantity());
        return ApiResponse.ok("Quantity updated", toResponse(cartRepository.save(cart)));
    }

    @DeleteMapping("/items/{itemId}")
    @Transactional
    public ApiResponse<CartResponse> removeItem(@PathVariable Long itemId, Authentication auth) {
        Cart cart = getOrCreateCart(auth.getName());
        cart.getItems().removeIf(i -> i.getId().equals(itemId));
        return ApiResponse.ok("Item removed", toResponse(cartRepository.save(cart)));
    }

    private Cart getOrCreateCart(String email) {
        User user = authService.getCurrentUser(email);
        return cartRepository.findByUserId(user.getId())
                .orElseGet(() -> cartRepository.save(Cart.builder().user(user).build()));
    }

    private void validateStock(Product product, ProductVariant variant, int requestedQty) {
        if (variant != null) {
            if (variant.getStockQuantity() > 0 && requestedQty > variant.getStockQuantity()) {
                throw AppException.badRequest("Only " + variant.getStockQuantity() + " units available for this variant");
            }
            return;
        }
        Inventory inv = inventoryRepository.findByProductId(product.getId()).orElse(null);
        if (inv != null && !"MADE_TO_ORDER".equals(inv.getAvailabilityStatus())) {
            int avail = Math.max(inv.getQuantityAvailable() - inv.getQuantityReserved(), 0);
            if (requestedQty > avail) {
                throw AppException.badRequest("Only " + avail + " units available in stock");
            }
        }
    }

    private CartResponse toResponse(Cart cart) {
        List<CartItemDto> items = cart.getItems().stream().map(i -> CartItemDto.builder()
                .id(i.getId())
                .productId(i.getProduct().getId())
                .productName(i.getProduct().getName())
                .productSlug(i.getProduct().getSlug())
                .sku(i.getVariant() != null ? i.getVariant().getSku() : i.getProduct().getSku())
                .variantId(i.getVariant() == null ? null : i.getVariant().getId())
                .variantName(i.getVariant() == null ? null : i.getVariant().getVariantName())
                .imageUrl(i.getProduct().getImages().isEmpty()
                        ? i.getProduct().getCategory().getImageUrl()
                        : i.getProduct().getImages().get(0).getImageUrl())
                .quantity(i.getQuantity())
                .unitPrice(i.getUnitPrice())
                .lineTotal(i.getUnitPrice().multiply(BigDecimal.valueOf(i.getQuantity())))
                .build()).toList();
        BigDecimal subtotal = items.stream().map(CartItemDto::getLineTotal).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal gst = subtotal.multiply(new BigDecimal("0.18")).setScale(2, java.math.RoundingMode.HALF_UP);
        return CartResponse.builder()
                .items(items)
                .subtotal(subtotal)
                .estimatedGst(gst)
                .estimatedTotal(subtotal.add(gst))
                .itemCount(items.stream().mapToInt(CartItemDto::getQuantity).sum())
                .build();
    }

    @Data
    public static class AddCartItemRequest {
        @NotNull private Long productId;
        private Long variantId;
        @Min(1) private int quantity = 1;
    }

    @Data
    public static class UpdateQtyRequest {
        @Min(1) private int quantity;
    }

    @Data @Builder @AllArgsConstructor
    public static class CartItemDto {
        private Long id;
        private Long productId;
        private String productName;
        private String productSlug;
        private String sku;
        private Long variantId;
        private String variantName;
        private String imageUrl;
        private int quantity;
        private BigDecimal unitPrice;
        private BigDecimal lineTotal;
    }

    @Data @Builder @AllArgsConstructor
    public static class CartResponse {
        private List<CartItemDto> items;
        private BigDecimal subtotal;
        private BigDecimal estimatedGst;
        private BigDecimal estimatedTotal;
        private int itemCount;
    }
}
