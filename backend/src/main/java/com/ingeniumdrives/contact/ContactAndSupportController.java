package com.ingeniumdrives.contact;

import com.ingeniumdrives.common.ApiResponse;
import com.ingeniumdrives.notification.EmailService;
import com.ingeniumdrives.user.AuthService;
import com.ingeniumdrives.user.User;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

interface ContactEnquiryRepository extends JpaRepository<ContactEnquiry, Long> {}
interface SupportTicketRepository extends JpaRepository<SupportTicket, Long> {
    List<SupportTicket> findByUserIdOrderByCreatedAtDesc(Long userId);
}

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class ContactAndSupportController {

    private final ContactEnquiryRepository contactRepo;
    private final SupportTicketRepository ticketRepo;
    private final AuthService authService;
    private final EmailService emailService;

    @PostMapping("/contact")
    public ApiResponse<ContactEnquiry> submitContact(@Valid @RequestBody ContactRequest req) {
        ContactEnquiry saved = contactRepo.save(ContactEnquiry.builder()
                .name(req.getName())
                .email(req.getEmail())
                .phone(req.getPhone())
                .company(req.getCompany())
                .enquiryType(req.getEnquiryType() == null ? "SALES" : req.getEnquiryType())
                .subject(req.getSubject())
                .message(req.getMessage())
                .status("NEW")
                .build());
        emailService.sendEmail(saved.getEmail(), "Enquiry Received — Ingenium Drives",
                "Thank you for reaching out regarding: " + saved.getSubject()
                        + ". Our team will respond within 1–2 business days.");
        return ApiResponse.ok("Enquiry submitted successfully", saved);
    }

    @GetMapping("/support-tickets/my")
    public ApiResponse<List<SupportTicket>> myTickets(Authentication auth) {
        User user = authService.getCurrentUser(auth.getName());
        return ApiResponse.ok(ticketRepo.findByUserIdOrderByCreatedAtDesc(user.getId()));
    }

    @PostMapping("/support-tickets")
    public ApiResponse<SupportTicket> createTicket(@Valid @RequestBody TicketRequest req, Authentication auth) {
        User user = authService.getCurrentUser(auth.getName());
        String num = "TKT-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        SupportTicket saved = ticketRepo.save(SupportTicket.builder()
                .ticketNumber(num)
                .user(user)
                .subject(req.getSubject())
                .category(req.getCategory() == null ? "TECHNICAL" : req.getCategory())
                .description(req.getDescription())
                .status("OPEN")
                .build());
        return ApiResponse.ok("Support ticket created", saved);
    }

    @Data
    public static class ContactRequest {
        @NotBlank private String name;
        @NotBlank @Email private String email;
        private String phone;
        private String company;
        private String enquiryType;
        @NotBlank private String subject;
        @NotBlank private String message;
    }

    @Data
    public static class TicketRequest {
        @NotBlank private String subject;
        private String category;
        @NotBlank private String description;
    }
}
