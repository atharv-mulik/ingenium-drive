package com.ingeniumdrives.rfq;

import com.ingeniumdrives.product.Product;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "rfq_items")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RfqItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "rfq_id", nullable = false)
    private Rfq rfq;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id")
    private Product product;

    @Column(name = "product_name", nullable = false, length = 200)
    private String productName;

    @Column(length = 80)
    private String sku;

    @Column(nullable = false)
    private int quantity;

    @Column(name = "target_specs", length = 500)
    private String targetSpecs;
}
