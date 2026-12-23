package com.ingeniumdrives.resource;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "faqs")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Faq {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 300)
    private String question;
    @Column(nullable = false, columnDefinition = "TEXT")
    private String answer;
    @Column(nullable = false, length = 80)
    @Builder.Default
    private String category = "General";
    @Column(name = "display_order", nullable = false)
    @Builder.Default
    private int displayOrder = 0;
    @Column(nullable = false)
    @Builder.Default
    private boolean published = true;
}
