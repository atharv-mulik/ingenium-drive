package com.ingeniumdrives.configurator;

import com.ingeniumdrives.common.ApiResponse;
import com.ingeniumdrives.notification.EmailService;
import com.ingeniumdrives.product.ProductDto;
import com.ingeniumdrives.product.ProductService;
import com.ingeniumdrives.user.AuthService;
import com.ingeniumdrives.user.User;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

interface ConfiguratorSubmissionRepository extends JpaRepository<ConfiguratorSubmission, Long> {}

/**
 * Smart Drive Configurator.
 * Intentionally avoids fabricating unverified engineering sizing formulas:
 * it matches relevant catalogue families based on simple metadata keywords and
 * forwards the full requirement set to the Ingenium Drives engineering team for review.
 */
@RestController
@RequestMapping("/api/v1/configurator")
@RequiredArgsConstructor
public class ConfiguratorController {

    private final ConfiguratorSubmissionRepository repository;
    private final ProductService productService;
    private final AuthService authService;
    private final EmailService emailService;

    @PostMapping("/submit")
    public ApiResponse<ConfiguratorResponse> submit(
            @Valid @RequestBody ConfiguratorRequest req,
            Authentication auth
    ) {
        User user = auth != null ? authService.getCurrentUser(auth.getName()) : null;
        String query = req.getPreferredGearRatio() != null && !req.getPreferredGearRatio().isBlank()
                ? req.getPreferredGearRatio() : req.getVoltage();
        List<ProductDto.ProductCard> matches = productService.searchProducts(
                query, null, null, null, req.getVoltage(), null, null, null, false, "featured", 0, 4
        ).getContent();
        if (matches.isEmpty()) {
            matches = productService.getFeaturedProducts().stream().limit(4).toList();
        }

        ConfiguratorSubmission saved = repository.save(ConfiguratorSubmission.builder()
                .userId(user == null ? null : user.getId())
                .contactName(req.getContactName())
                .contactEmail(req.getContactEmail())
                .contactPhone(req.getContactPhone())
                .companyName(req.getCompanyName())
                .applicationType(req.getApplicationType())
                .requiredLoad(req.getRequiredLoad())
                .requiredSpeedRpm(req.getRequiredSpeedRpm())
                .requiredTorque(req.getRequiredTorque())
                .voltage(req.getVoltage())
                .preferredGearRatio(req.getPreferredGearRatio())
                .mountingRequirements(req.getMountingRequirements())
                .availableSpace(req.getAvailableSpace())
                .additionalNotes(req.getAdditionalNotes())
                .matchedProductIds(matches.stream().map(m -> String.valueOf(m.getId())).collect(Collectors.joining(",")))
                .status("SUBMITTED")
                .build());

        emailService.sendEmail(saved.getContactEmail(),
                "Drive Requirement Received — Ingenium Drives",
                "We have received your engineering requirement summary for " + saved.getApplicationType()
                        + ". Final product suitability must be confirmed by our engineering team.");

        return ApiResponse.ok("Requirements submitted for engineering review",
                ConfiguratorResponse.builder()
                        .submissionId(saved.getId())
                        .disclaimer("Final drive selection and torque/thermal suitability must be validated by the Ingenium Drives engineering team. Items below are catalogue references for discussion.")
                        .referenceProducts(matches)
                        .build());
    }

    @Data
    public static class ConfiguratorRequest {
        @NotBlank private String contactName;
        @NotBlank @Email private String contactEmail;
        private String contactPhone;
        private String companyName;
        @NotBlank private String applicationType;
        private String requiredLoad;
        private String requiredSpeedRpm;
        private String requiredTorque;
        private String voltage;
        private String preferredGearRatio;
        private String mountingRequirements;
        private String availableSpace;
        private String additionalNotes;
    }

    @Data @Builder @AllArgsConstructor
    public static class ConfiguratorResponse {
        private Long submissionId;
        private String disclaimer;
        private List<ProductDto.ProductCard> referenceProducts;
    }
}
