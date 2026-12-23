package com.ingeniumdrives.contact;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "contact_enquiries")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ContactEnquiry {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 120)
    private String name;
    @Column(nullable = false, length = 160)
    private String email;
    @Column(length = 30)
    private String phone;
    @Column(length = 160)
    private String company;
    @Column(name = "enquiry_type", nullable = false, length = 50)
    @Builder.Default
    private String enquiryType = "SALES";
    @Column(nullable = false, length = 200)
    private String subject;
    @Column(nullable = false, columnDefinition = "TEXT")
    private String message;
    @Column(nullable = false, length = 30)
    @Builder.Default
    private String status = "NEW";
    @Column(name = "created_at", nullable = false)
    @Builder.Default
    private Instant createdAt = Instant.now();
}
