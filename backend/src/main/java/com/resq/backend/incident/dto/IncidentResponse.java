package com.resq.backend.incident.dto;

import com.resq.backend.incident.entity.IncidentCategory;
import com.resq.backend.incident.entity.IncidentStatus;
import com.resq.backend.incident.entity.SeverityLevel;

import java.math.BigDecimal;
import java.time.Instant;

public record IncidentResponse(
    Long id,
    String referenceCode,
    String title,
    IncidentCategory category,
    String description,
    int severity,
    SeverityLevel severityLevel,
    IncidentStatus status,
    String locationAddress,
    BigDecimal latitude,
    BigDecimal longitude,
    Instant createdAt,
    Instant updatedAt,
    Long version
) {
}
