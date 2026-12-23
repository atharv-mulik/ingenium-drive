package com.ingeniumdrives.audit;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuditService {

    private final AuditLogRepository auditLogRepository;

    public void log(String actorEmail, String action, String entityType, String entityId, String details) {
        auditLogRepository.save(AuditLog.builder()
                .actorEmail(actorEmail == null ? "system" : actorEmail)
                .action(action)
                .entityType(entityType)
                .entityId(entityId)
                .details(details)
                .build());
    }
}
