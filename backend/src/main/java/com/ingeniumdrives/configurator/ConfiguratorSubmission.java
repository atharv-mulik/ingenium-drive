package com.ingeniumdrives.configurator;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "configurator_submissions")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ConfiguratorSubmission {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "user_id")
    private Long userId;
    @Column(name = "contact_name", nullable = false, length = 120)
    private String contactName;
    @Column(name = "contact_email", nullable = false, length = 160)
    private String contactEmail;
    @Column(name = "contact_phone", length = 30)
    private String contactPhone;
    @Column(name = "company_name", length = 160)
    private String companyName;
    @Column(name = "application_type", nullable = false, length = 100)
    private String applicationType;
    @Column(name = "required_load", length = 80)
    private String requiredLoad;
    @Column(name = "required_speed_rpm", length = 80)
    private String requiredSpeedRpm;
    @Column(name = "required_torque", length = 80)
    private String requiredTorque;
    @Column(length = 60)
    private String voltage;
    @Column(name = "preferred_gear_ratio", length = 60)
    private String preferredGearRatio;
    @Column(name = "mounting_requirements", length = 200)
    private String mountingRequirements;
    @Column(name = "available_space", length = 160)
    private String availableSpace;
    @Column(name = "additional_notes", columnDefinition = "TEXT")
    private String additionalNotes;
    @Column(name = "matched_product_ids", length = 300)
    private String matchedProductIds;
    @Column(nullable = false, length = 30)
    @Builder.Default
    private String status = "SUBMITTED";
    @Column(name = "created_at", nullable = false)
    @Builder.Default
    private Instant createdAt = Instant.now();
}
