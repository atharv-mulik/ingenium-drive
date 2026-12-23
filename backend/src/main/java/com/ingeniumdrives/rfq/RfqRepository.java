package com.ingeniumdrives.rfq;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface RfqRepository extends JpaRepository<Rfq, Long> {
    Optional<Rfq> findByRfqNumber(String rfqNumber);
    List<Rfq> findByUserIdOrderByCreatedAtDesc(Long userId);
    Page<Rfq> findAllByOrderByCreatedAtDesc(Pageable pageable);
    long countByStatus(String status);
}
