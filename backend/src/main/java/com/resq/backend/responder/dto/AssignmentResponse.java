package com.resq.backend.responder.dto;

import com.resq.backend.responder.entity.AssignmentStatus;
import com.resq.backend.incident.entity.IncidentStatus;

import java.math.BigDecimal;
import java.time.Instant;

public record AssignmentResponse(
        Long id,
        Long incidentId,
        String incidentTitle,
        IncidentStatus incidentStatus,
        Long responderId,
        String responderName,
        AssignmentStatus status,
        BigDecimal matchingScore,
        BigDecimal distanceKm,
        Instant assignedAt,
        Long incidentVersion,
        Long version
) {}
