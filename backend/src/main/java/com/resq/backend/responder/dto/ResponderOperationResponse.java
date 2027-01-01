package com.resq.backend.responder.dto;

import com.resq.backend.incident.dto.IncidentResponse;
import com.resq.backend.responder.entity.AssignmentStatus;

import java.math.BigDecimal;
import java.time.Instant;

public record ResponderOperationResponse(
    Long id,
    IncidentResponse incident,
    AssignmentStatus status,
    BigDecimal matchingScore,
    BigDecimal distanceKm,
    Instant assignedAt,
    Instant startedAt,
    Instant completedAt,
    String resolutionNotes,
    Long version
) {}
