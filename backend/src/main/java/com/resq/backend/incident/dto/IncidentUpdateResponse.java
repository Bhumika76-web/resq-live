package com.resq.backend.incident.dto;

import com.resq.backend.incident.entity.IncidentStatus;

import java.time.Instant;

public record IncidentUpdateResponse(
    Long id,
    IncidentStatus previousStatus,
    IncidentStatus newStatus,
    String message,
    Instant createdAt
) {
}
