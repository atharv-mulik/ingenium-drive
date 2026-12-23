package com.ingeniumdrives.quotation;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface QuotationRepository extends JpaRepository<Quotation, Long> {
    List<Quotation> findByRfqUserIdOrderByCreatedAtDesc(Long userId);
    List<Quotation> findAllByOrderByCreatedAtDesc();
    long countByStatus(String status);
}
