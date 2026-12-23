package com.ingeniumdrives.order;

import com.ingeniumdrives.cart.Cart;
import com.ingeniumdrives.cart.CartRepository;
import com.ingeniumdrives.common.ApiResponse;
import com.ingeniumdrives.common.AppException;
import com.ingeniumdrives.notification.EmailService;
import com.ingeniumdrives.payment.Payment;
import com.ingeniumdrives.payment.PaymentRepository;
import com.ingeniumdrives.user.AuthService;
import com.ingeniumdrives.user.User;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final PaymentRepository paymentRepository;
    private final AuthService authService;
    private final EmailService emailService;

    @PostMapping("/checkout")
    @Transactional
    public ApiResponse<OrderDto> checkout(@Valid @RequestBody CheckoutRequest req, Authentication auth) {
        User user = authService.getCurrentUser(auth.getName());
        Cart cart = cartRepository.findByUserId(user.getId())
                .orElseThrow(() -> AppException.badRequest("Your cart is empty"));
        if (cart.getItems().isEmpty()) {
            throw AppException.badRequest("Your cart is empty");
        }

        BigDecimal subtotal = BigDecimal.ZERO;
        String orderNumber = "IND-" + java.time.Year.now().getValue() + "-"
                + UUID.randomUUID().toString().substring(0, 6).toUpperCase();

        Order order = Order.builder()
                .orderNumber(orderNumber)
                .user(user)
                .customerName(req.getCustomerName())
                .customerEmail(req.getCustomerEmail())
                .customerPhone(req.getCustomerPhone())
                .companyName(req.getCompanyName())
                .gstNumber(req.getGstNumber())
                .billingAddress(req.getBillingAddress())
                .shippingAddress(req.getShippingAddress())
                .paymentMethod(req.getPaymentMethod() == null ? "MOCK_RAZORPAY" : req.getPaymentMethod())
                .notes(req.getNotes())
                .orderStatus("CONFIRMED")
                .paymentStatus("MOCK_PAID")
                .subtotal(BigDecimal.ZERO)
                .taxAmount(BigDecimal.ZERO)
                .shippingAmount(BigDecimal.ZERO)
                .totalAmount(BigDecimal.ZERO)
                .build();

        for (var ci : cart.getItems()) {
            BigDecimal lineTotal = ci.getUnitPrice().multiply(BigDecimal.valueOf(ci.getQuantity()));
            subtotal = subtotal.add(lineTotal);
            order.getItems().add(OrderItem.builder()
                    .order(order)
                    .product(ci.getProduct())
                    .variant(ci.getVariant())
                    .productName(ci.getProduct().getName())
                    .sku(ci.getVariant() != null ? ci.getVariant().getSku() : ci.getProduct().getSku())
                    .quantity(ci.getQuantity())
                    .unitPrice(ci.getUnitPrice())
                    .lineTotal(lineTotal)
                    .build());
        }

        BigDecimal tax = subtotal.multiply(new BigDecimal("0.18")).setScale(2, RoundingMode.HALF_UP);
        BigDecimal total = subtotal.add(tax);
        order.setSubtotal(subtotal);
        order.setTaxAmount(tax);
        order.setTotalAmount(total);

        Order saved = orderRepository.save(order);

        paymentRepository.save(Payment.builder()
                .order(saved)
                .provider(order.getPaymentMethod())
                .providerOrderId("mock_ord_" + UUID.randomUUID().toString().substring(0, 8))
                .providerPaymentId("mock_pay_" + UUID.randomUUID().toString().substring(0, 8))
                .amount(total)
                .currency("INR")
                .status("CAPTURED_MOCK")
                .idempotencyKey("idem_" + saved.getOrderNumber())
                .signatureVerified(false)
                .rawMetadata("{\"mode\":\"development_mock\"}")
                .build());

        cart.getItems().clear();
        cartRepository.save(cart);

        emailService.sendEmail(saved.getCustomerEmail(),
                "Order Confirmation — " + saved.getOrderNumber(),
                "Thank you for your order with Ingenium Drives. Order Total: INR " + saved.getTotalAmount()
                        + " (Development mock payment mode).");

        return ApiResponse.ok("Order placed successfully (mock payment)", toDto(saved));
    }

    @GetMapping("/my")
    @Transactional(readOnly = true)
    public ApiResponse<List<OrderDto>> myOrders(Authentication auth) {
        User user = authService.getCurrentUser(auth.getName());
        return ApiResponse.ok(orderRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(OrderController::toDto).toList());
    }

    @GetMapping("/{orderNumber}")
    @Transactional(readOnly = true)
    public ApiResponse<OrderDto> getOrder(@PathVariable String orderNumber, Authentication auth) {
        User user = authService.getCurrentUser(auth.getName());
        Order order = orderRepository.findByOrderNumber(orderNumber)
                .orElseThrow(() -> AppException.notFound("Order not found"));
        boolean isStaff = user.getRoles().stream()
                .anyMatch(r -> r.getName().equals("ADMIN") || r.getName().equals("SUPER_ADMIN") || r.getName().equals("SALES"));
        if (!isStaff && (order.getUser() == null || !order.getUser().getId().equals(user.getId()))) {
            throw AppException.forbidden("Access denied");
        }
        return ApiResponse.ok(toDto(order));
    }

    public static OrderDto toDto(Order o) {
        return OrderDto.builder()
                .id(o.getId())
                .orderNumber(o.getOrderNumber())
                .customerName(o.getCustomerName())
                .customerEmail(o.getCustomerEmail())
                .customerPhone(o.getCustomerPhone())
                .companyName(o.getCompanyName())
                .billingAddress(o.getBillingAddress())
                .shippingAddress(o.getShippingAddress())
                .subtotal(o.getSubtotal())
                .taxAmount(o.getTaxAmount())
                .shippingAmount(o.getShippingAmount())
                .totalAmount(o.getTotalAmount())
                .currency(o.getCurrency())
                .orderStatus(o.getOrderStatus())
                .paymentStatus(o.getPaymentStatus())
                .paymentMethod(o.getPaymentMethod())
                .notes(o.getNotes())
                .createdAt(o.getCreatedAt())
                .items(o.getItems().stream().map(i -> OrderItemDto.builder()
                        .id(i.getId()).productName(i.getProductName()).sku(i.getSku())
                        .quantity(i.getQuantity()).unitPrice(i.getUnitPrice()).lineTotal(i.getLineTotal()).build()).toList())
                .build();
    }

    @Data
    public static class CheckoutRequest {
        @NotBlank private String customerName;
        @NotBlank @Email private String customerEmail;
        @NotBlank private String customerPhone;
        private String companyName;
        private String gstNumber;
        @NotBlank private String billingAddress;
        @NotBlank private String shippingAddress;
        private String paymentMethod;
        private String notes;
    }

    @Data @Builder @AllArgsConstructor
    public static class OrderItemDto {
        private Long id;
        private String productName;
        private String sku;
        private int quantity;
        private BigDecimal unitPrice;
        private BigDecimal lineTotal;
    }

    @Data @Builder @AllArgsConstructor
    public static class OrderDto {
        private Long id;
        private String orderNumber;
        private String customerName;
        private String customerEmail;
        private String customerPhone;
        private String companyName;
        private String billingAddress;
        private String shippingAddress;
        private BigDecimal subtotal;
        private BigDecimal taxAmount;
        private BigDecimal shippingAmount;
        private BigDecimal totalAmount;
        private String currency;
        private String orderStatus;
        private String paymentStatus;
        private String paymentMethod;
        private String notes;
        private Instant createdAt;
        private List<OrderItemDto> items;
    }
}
