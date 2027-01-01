package com.resq.backend.incident.dto;

import com.resq.backend.incident.entity.IncidentCategory;
import com.resq.backend.incident.entity.IncidentStatus;
import com.resq.backend.incident.entity.SeverityLevel;

import java.time.Instant;

public record IncidentSummaryResponse(
    Long id,
    String referenceCode,
    String title,
    IncidentCategory category,
    int severity,
    SeverityLevel severityLevel,
    IncidentStatus status,
    String locationAddress,
    Instant createdAt,
    Instant updatedAt
) {
}
