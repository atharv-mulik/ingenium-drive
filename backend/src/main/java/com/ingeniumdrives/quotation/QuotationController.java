package com.ingeniumdrives.quotation;

import com.ingeniumdrives.common.ApiResponse;
import com.ingeniumdrives.common.AppException;
import com.ingeniumdrives.rfq.Rfq;
import com.ingeniumdrives.rfq.RfqRepository;
import com.ingeniumdrives.rfq.RfqStatusHistory;
import com.ingeniumdrives.user.AuthService;
import com.ingeniumdrives.user.User;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/quotations")
@RequiredArgsConstructor
public class QuotationController {

    private final QuotationRepository quotationRepository;
    private final RfqRepository rfqRepository;
    private final AuthService authService;

    @GetMapping("/my")
    @Transactional(readOnly = true)
    public ApiResponse<List<QuotationDto>> myQuotations(Authentication auth) {
        User user = authService.getCurrentUser(auth.getName());
        return ApiResponse.ok(quotationRepository.findByRfqUserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(QuotationController::toDto).toList());
    }

    @PostMapping("/{id}/respond")
    @Transactional
    public ApiResponse<QuotationDto> respond(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            Authentication auth
    ) {
        User user = authService.getCurrentUser(auth.getName());
        Quotation q = quotationRepository.findById(id)
                .orElseThrow(() -> AppException.notFound("Quotation not found"));
        Rfq rfq = q.getRfq();
        if (rfq.getUser() == null || !rfq.getUser().getId().equals(user.getId())) {
            throw AppException.forbidden("Access denied");
        }
        String action = body.getOrDefault("action", "").toUpperCase();
        if (!action.equals("ACCEPTED") && !action.equals("REJECTED")) {
            throw AppException.badRequest("Action must be ACCEPTED or REJECTED");
        }
        q.setStatus(action);
        String prev = rfq.getStatus();
        rfq.setStatus(action);
        rfq.getHistory().add(RfqStatusHistory.builder()
                .rfq(rfq).fromStatus(prev).toStatus(action)
                .changedBy(user.getEmail()).comment("Customer responded: " + action).build());
        rfqRepository.save(rfq);
        return ApiResponse.ok("Quotation " + action.toLowerCase(), toDto(quotationRepository.save(q)));
    }

    public static QuotationDto toDto(Quotation q) {
        return QuotationDto.builder()
                .id(q.getId())
                .quotationNumber(q.getQuotationNumber())
                .rfqId(q.getRfq().getId())
                .rfqNumber(q.getRfq().getRfqNumber())
                .contactName(q.getRfq().getContactName())
                .companyName(q.getRfq().getCompanyName())
                .subtotal(q.getSubtotal())
                .discountAmount(q.getDiscountAmount())
                .taxPercent(q.getTaxPercent())
                .taxAmount(q.getTaxAmount())
                .totalAmount(q.getTotalAmount())
                .currency(q.getCurrency())
                .validUntil(q.getValidUntil())
                .termsAndConditions(q.getTermsAndConditions())
                .notes(q.getNotes())
                .status(q.getStatus())
                .createdAt(q.getCreatedAt())
                .items(q.getItems().stream().map(i -> QuotationItemDto.builder()
                        .id(i.getId()).description(i.getDescription()).sku(i.getSku())
                        .quantity(i.getQuantity()).unitPrice(i.getUnitPrice()).lineTotal(i.getLineTotal()).build()).toList())
                .build();
    }

    @Data @Builder @AllArgsConstructor
    public static class QuotationItemDto {
        private Long id;
        private String description;
        private String sku;
        private int quantity;
        private BigDecimal unitPrice;
        private BigDecimal lineTotal;
    }

    @Data @Builder @AllArgsConstructor
    public static class QuotationDto {
        private Long id;
        private String quotationNumber;
        private Long rfqId;
        private String rfqNumber;
        private String contactName;
        private String companyName;
        private BigDecimal subtotal;
        private BigDecimal discountAmount;
        private BigDecimal taxPercent;
        private BigDecimal taxAmount;
        private BigDecimal totalAmount;
        private String currency;
        private LocalDate validUntil;
        private String termsAndConditions;
        private String notes;
        private String status;
        private Instant createdAt;
        private List<QuotationItemDto> items;
    }
}
