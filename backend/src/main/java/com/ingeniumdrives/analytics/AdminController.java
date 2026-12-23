package com.ingeniumdrives.analytics;

import com.ingeniumdrives.audit.AuditLog;
import com.ingeniumdrives.audit.AuditLogRepository;
import com.ingeniumdrives.audit.AuditService;
import com.ingeniumdrives.common.ApiResponse;
import com.ingeniumdrives.common.AppException;
import com.ingeniumdrives.common.PageResponse;
import com.ingeniumdrives.notification.EmailService;
import com.ingeniumdrives.order.Order;
import com.ingeniumdrives.order.OrderController;
import com.ingeniumdrives.order.OrderRepository;
import com.ingeniumdrives.product.ProductDto;
import com.ingeniumdrives.product.ProductRepository;
import com.ingeniumdrives.product.ProductService;
import com.ingeniumdrives.quotation.Quotation;
import com.ingeniumdrives.quotation.QuotationController;
import com.ingeniumdrives.quotation.QuotationItem;
import com.ingeniumdrives.quotation.QuotationRepository;
import com.ingeniumdrives.rfq.Rfq;
import com.ingeniumdrives.rfq.RfqController;
import com.ingeniumdrives.rfq.RfqRepository;
import com.ingeniumdrives.rfq.RfqStatusHistory;
import com.ingeniumdrives.user.AuthDto;
import com.ingeniumdrives.user.AuthService;
import com.ingeniumdrives.user.User;
import com.ingeniumdrives.user.UserRepository;
import jakarta.validation.Valid;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN','SALES')")
public class AdminController {

    private final ProductRepository productRepository;
    private final ProductService productService;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final RfqRepository rfqRepository;
    private final QuotationRepository quotationRepository;
    private final AuditLogRepository auditLogRepository;
    private final AuditService auditService;
    private final AuthService authService;
    private final EmailService emailService;

    @GetMapping("/analytics/dashboard")
    public ApiResponse<Map<String, Object>> dashboard() {
        BigDecimal totalSales = orderRepository.findAll().stream()
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return ApiResponse.ok(Map.of(
                "totalProducts", productRepository.count(),
                "totalCustomers", userRepository.count(),
                "totalOrders", orderRepository.count(),
                "totalSales", totalSales,
                "pendingOrders", orderRepository.countByOrderStatus("PENDING"),
                "newRfqs", rfqRepository.countByStatus("NEW"),
                "pendingQuotations", quotationRepository.countByStatus("SENT"),
                "recentAuditLogs", auditLogRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(0, 8)).getContent()
        ));
    }

    @GetMapping("/products")
    public ApiResponse<PageResponse<ProductDto.ProductCard>> listProducts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ApiResponse.ok(productService.searchProducts(
                null, null, null, null, null, null, null, null, true, "newest", page, size));
    }

    @PostMapping("/products")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ApiResponse<ProductDto.ProductDetail> createProduct(
            @Valid @RequestBody ProductDto.UpsertProductRequest req, Authentication auth) {
        return ApiResponse.ok("Product created", productService.createProduct(req, auth.getName()));
    }

    @PutMapping("/products/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ApiResponse<ProductDto.ProductDetail> updateProduct(
            @PathVariable Long id, @Valid @RequestBody ProductDto.UpsertProductRequest req, Authentication auth) {
        return ApiResponse.ok("Product updated", productService.updateProduct(id, req, auth.getName()));
    }

    @DeleteMapping("/products/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ApiResponse<String> archiveProduct(@PathVariable Long id, Authentication auth) {
        productService.archiveProduct(id, auth.getName());
        return ApiResponse.ok("Product archived", "ARCHIVED");
    }

    @GetMapping("/orders")
    @Transactional(readOnly = true)
    public ApiResponse<PageResponse<OrderController.OrderDto>> orders(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ApiResponse.ok(PageResponse.from(
                orderRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(page, size))
                        .map(OrderController::toDto)));
    }

    @PatchMapping("/orders/{id}/status")
    @Transactional
    public ApiResponse<OrderController.OrderDto> updateOrderStatus(
            @PathVariable Long id, @RequestBody Map<String, String> body, Authentication auth) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> AppException.notFound("Order not found"));
        String status = body.getOrDefault("status", "").toUpperCase();
        order.setOrderStatus(status);
        auditService.log(auth.getName(), "UPDATE_ORDER_STATUS", "ORDER", String.valueOf(id), "Set status to " + status);
        return ApiResponse.ok("Order status updated", OrderController.toDto(orderRepository.save(order)));
    }

    @GetMapping("/rfqs")
    @Transactional(readOnly = true)
    public ApiResponse<PageResponse<RfqController.RfqDto>> rfqs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ApiResponse.ok(PageResponse.from(
                rfqRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(page, size))
                        .map(RfqController::toDto)));
    }

    @PatchMapping("/rfqs/{id}/status")
    @Transactional
    public ApiResponse<RfqController.RfqDto> updateRfqStatus(
            @PathVariable Long id, @RequestBody Map<String, String> body, Authentication auth) {
        Rfq rfq = rfqRepository.findById(id)
                .orElseThrow(() -> AppException.notFound("RFQ not found"));
        String prev = rfq.getStatus();
        String next = body.getOrDefault("status", prev).toUpperCase();
        rfq.setStatus(next);
        if (body.containsKey("internalNotes")) {
            rfq.setInternalNotes(body.get("internalNotes"));
        }
        rfq.getHistory().add(RfqStatusHistory.builder()
                .rfq(rfq).fromStatus(prev).toStatus(next)
                .changedBy(auth.getName()).comment(body.getOrDefault("comment", "Updated by staff")).build());
        auditService.log(auth.getName(), "UPDATE_RFQ_STATUS", "RFQ", String.valueOf(id), prev + " -> " + next);
        return ApiResponse.ok("RFQ updated", RfqController.toDto(rfqRepository.save(rfq)));
    }

    @GetMapping("/quotations")
    @Transactional(readOnly = true)
    public ApiResponse<List<QuotationController.QuotationDto>> quotations() {
        return ApiResponse.ok(quotationRepository.findAllByOrderByCreatedAtDesc()
                .stream().map(QuotationController::toDto).toList());
    }

    @PostMapping("/quotations")
    @Transactional
    public ApiResponse<QuotationController.QuotationDto> createQuotation(
            @RequestBody CreateQuotationRequest req, Authentication auth) {
        Rfq rfq = rfqRepository.findById(req.getRfqId())
                .orElseThrow(() -> AppException.notFound("RFQ not found"));
        User staff = authService.getCurrentUser(auth.getName());

        BigDecimal subtotal = BigDecimal.ZERO;
        Quotation q = Quotation.builder()
                .quotationNumber("QT-" + java.time.Year.now().getValue() + "-"
                        + UUID.randomUUID().toString().substring(0, 6).toUpperCase())
                .rfq(rfq)
                .createdBy(staff)
                .discountAmount(req.getDiscountAmount() == null ? BigDecimal.ZERO : req.getDiscountAmount())
                .taxPercent(req.getTaxPercent() == null ? new BigDecimal("18.00") : req.getTaxPercent())
                .validUntil(req.getValidUntil() == null ? LocalDate.now().plusDays(15) : req.getValidUntil())
                .termsAndConditions(req.getTermsAndConditions())
                .notes(req.getNotes())
                .status("SENT")
                .build();

        for (var item : req.getItems()) {
            BigDecimal line = item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
            subtotal = subtotal.add(line);
            q.getItems().add(QuotationItem.builder()
                    .quotation(q)
                    .description(item.getDescription())
                    .sku(item.getSku())
                    .quantity(item.getQuantity())
                    .unitPrice(item.getUnitPrice())
                    .lineTotal(line)
                    .build());
        }

        BigDecimal taxable = subtotal.subtract(q.getDiscountAmount()).max(BigDecimal.ZERO);
        BigDecimal tax = taxable.multiply(q.getTaxPercent()).divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
        q.setSubtotal(subtotal);
        q.setTaxAmount(tax);
        q.setTotalAmount(taxable.add(tax));

        Quotation saved = quotationRepository.save(q);
        String prev = rfq.getStatus();
        rfq.setStatus("QUOTATION_SENT");
        rfq.getHistory().add(RfqStatusHistory.builder()
                .rfq(rfq).fromStatus(prev).toStatus("QUOTATION_SENT")
                .changedBy(auth.getName()).comment("Quotation " + saved.getQuotationNumber() + " sent").build());
        rfqRepository.save(rfq);

        emailService.sendEmail(rfq.getContactEmail(),
                "Quotation " + saved.getQuotationNumber() + " from Ingenium Drives",
                "Your quotation " + saved.getQuotationNumber() + " for RFQ " + rfq.getRfqNumber()
                        + " is ready. Total: INR " + saved.getTotalAmount());

        auditService.log(auth.getName(), "CREATE_QUOTATION", "QUOTATION", String.valueOf(saved.getId()),
                "Created quotation " + saved.getQuotationNumber() + " for RFQ " + rfq.getRfqNumber());
        return ApiResponse.ok("Quotation created and sent", QuotationController.toDto(saved));
    }

    @GetMapping("/users")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ApiResponse<List<AuthDto.UserSummary>> users() {
        return ApiResponse.ok(userRepository.findAll().stream().map(AuthService::toSummary).toList());
    }

    @PatchMapping("/users/{id}/active")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ApiResponse<AuthDto.UserSummary> toggleActive(
            @PathVariable Long id, @RequestBody Map<String, Boolean> body, Authentication auth) {
        User u = userRepository.findById(id).orElseThrow(() -> AppException.notFound("User not found"));
        boolean active = body.getOrDefault("active", true);
        u.setActive(active);
        auditService.log(auth.getName(), "TOGGLE_USER_ACTIVE", "USER", String.valueOf(id), "active=" + active);
        return ApiResponse.ok("User updated", AuthService.toSummary(userRepository.save(u)));
    }

    @GetMapping("/audit-logs")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ApiResponse<PageResponse<AuditLog>> auditLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "25") int size
    ) {
        return ApiResponse.ok(PageResponse.from(
                auditLogRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(page, size))));
    }

    @Data
    public static class CreateQuotationRequest {
        private Long rfqId;
        private BigDecimal discountAmount;
        private BigDecimal taxPercent;
        private LocalDate validUntil;
        private String termsAndConditions;
        private String notes;
        private List<QuotationItemInput> items;
    }

    @Data
    public static class QuotationItemInput {
        private String description;
        private String sku;
        private int quantity;
        private BigDecimal unitPrice;
    }
}
