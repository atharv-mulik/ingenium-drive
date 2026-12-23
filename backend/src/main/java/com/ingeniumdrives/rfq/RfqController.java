package com.ingeniumdrives.rfq;

import com.ingeniumdrives.common.ApiResponse;
import com.ingeniumdrives.common.AppException;
import com.ingeniumdrives.notification.EmailService;
import com.ingeniumdrives.notification.FileStorageService;
import com.ingeniumdrives.product.ProductRepository;
import com.ingeniumdrives.user.AuthService;
import com.ingeniumdrives.user.User;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/rfqs")
@RequiredArgsConstructor
public class RfqController {

    private final RfqRepository rfqRepository;
    private final ProductRepository productRepository;
    private final AuthService authService;
    private final EmailService emailService;
    private final FileStorageService fileStorageService;

    @PostMapping
    @Transactional
    public ApiResponse<RfqDto> submit(@Valid @RequestBody CreateRfqRequest req, Authentication auth) {
        User user = auth != null ? authService.getCurrentUser(auth.getName()) : null;
        String rfqNumber = "RFQ-" + java.time.Year.now().getValue() + "-"
                + UUID.randomUUID().toString().substring(0, 6).toUpperCase();

        Rfq rfq = Rfq.builder()
                .rfqNumber(rfqNumber)
                .user(user)
                .contactName(req.getContactName())
                .contactEmail(req.getContactEmail())
                .contactPhone(req.getContactPhone())
                .companyName(req.getCompanyName())
                .applicationSummary(req.getApplicationSummary())
                .technicalRequirements(req.getTechnicalRequirements())
                .status("NEW")
                .build();

        if (req.getItems() != null) {
            for (var itemReq : req.getItems()) {
                var product = itemReq.getProductId() != null
                        ? productRepository.findById(itemReq.getProductId()).orElse(null) : null;
                rfq.getItems().add(RfqItem.builder()
                        .rfq(rfq)
                        .product(product)
                        .productName(itemReq.getProductName())
                        .sku(itemReq.getSku())
                        .quantity(itemReq.getQuantity())
                        .targetSpecs(itemReq.getTargetSpecs())
                        .build());
            }
        }

        rfq.getHistory().add(RfqStatusHistory.builder()
                .rfq(rfq)
                .fromStatus(null)
                .toStatus("NEW")
                .changedBy(req.getContactEmail())
                .comment("RFQ submitted")
                .build());

        Rfq saved = rfqRepository.save(rfq);
        emailService.sendEmail(saved.getContactEmail(),
                "RFQ Received — " + saved.getRfqNumber(),
                "We have received your Request for Quotation (" + saved.getRfqNumber()
                        + "). Our sales engineering team will review it shortly.");

        return ApiResponse.ok("RFQ submitted successfully", toDto(saved));
    }

    @PostMapping("/{id}/attachment")
    @Transactional
    public ApiResponse<RfqDto> uploadAttachment(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file
    ) {
        Rfq rfq = rfqRepository.findById(id)
                .orElseThrow(() -> AppException.notFound("RFQ not found"));
        String storedUrl = fileStorageService.store(file, "rfqs");
        rfq.setAttachmentUrl(storedUrl);
        rfq.setAttachmentName(file.getOriginalFilename());
        return ApiResponse.ok("Attachment uploaded", toDto(rfqRepository.save(rfq)));
    }

    @GetMapping("/my")
    @Transactional(readOnly = true)
    public ApiResponse<List<RfqDto>> myRfqs(Authentication auth) {
        User user = authService.getCurrentUser(auth.getName());
        return ApiResponse.ok(rfqRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(RfqController::toDto).toList());
    }

    public static RfqDto toDto(Rfq r) {
        return RfqDto.builder()
                .id(r.getId())
                .rfqNumber(r.getRfqNumber())
                .contactName(r.getContactName())
                .contactEmail(r.getContactEmail())
                .contactPhone(r.getContactPhone())
                .companyName(r.getCompanyName())
                .applicationSummary(r.getApplicationSummary())
                .technicalRequirements(r.getTechnicalRequirements())
                .attachmentUrl(r.getAttachmentUrl())
                .attachmentName(r.getAttachmentName())
                .status(r.getStatus())
                .internalNotes(r.getInternalNotes())
                .createdAt(r.getCreatedAt())
                .items(r.getItems().stream().map(i -> RfqItemDto.builder()
                        .id(i.getId()).productName(i.getProductName()).sku(i.getSku())
                        .quantity(i.getQuantity()).targetSpecs(i.getTargetSpecs()).build()).toList())
                .history(r.getHistory().stream().map(h -> HistoryDto.builder()
                        .fromStatus(h.getFromStatus()).toStatus(h.getToStatus())
                        .changedBy(h.getChangedBy()).comment(h.getComment()).createdAt(h.getCreatedAt()).build()).toList())
                .build();
    }

    @Data
    public static class CreateRfqRequest {
        @NotBlank private String contactName;
        @NotBlank @Email private String contactEmail;
        @NotBlank private String contactPhone;
        private String companyName;
        @NotBlank private String applicationSummary;
        private String technicalRequirements;
        private List<RfqItemRequest> items;
    }

    @Data
    public static class RfqItemRequest {
        private Long productId;
        @NotBlank private String productName;
        private String sku;
        @Min(1) private int quantity = 1;
        private String targetSpecs;
    }

    @Data @Builder @AllArgsConstructor
    public static class RfqItemDto {
        private Long id;
        private String productName;
        private String sku;
        private int quantity;
        private String targetSpecs;
    }

    @Data @Builder @AllArgsConstructor
    public static class HistoryDto {
        private String fromStatus;
        private String toStatus;
        private String changedBy;
        private String comment;
        private Instant createdAt;
    }

    @Data @Builder @AllArgsConstructor
    public static class RfqDto {
        private Long id;
        private String rfqNumber;
        private String contactName;
        private String contactEmail;
        private String contactPhone;
        private String companyName;
        private String applicationSummary;
        private String technicalRequirements;
        private String attachmentUrl;
        private String attachmentName;
        private String status;
        private String internalNotes;
        private Instant createdAt;
        private List<RfqItemDto> items;
        private List<HistoryDto> history;
    }
}
