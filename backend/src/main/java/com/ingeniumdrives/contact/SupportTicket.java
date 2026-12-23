package com.ingeniumdrives.contact;

import com.ingeniumdrives.common.BaseEntity;
import com.ingeniumdrives.user.User;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "support_tickets")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class SupportTicket extends BaseEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "ticket_number", nullable = false, unique = true, length = 40)
    private String ticketNumber;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    @Column(nullable = false, length = 200)
    private String subject;
    @Column(nullable = false, length = 60)
    @Builder.Default
    private String category = "TECHNICAL";
    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;
    @Column(nullable = false, length = 30)
    @Builder.Default
    private String status = "OPEN";
    @Column(name = "admin_response", columnDefinition = "TEXT")
    private String adminResponse;
}
