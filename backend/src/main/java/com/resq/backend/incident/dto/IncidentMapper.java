package com.resq.backend.incident.dto;

import com.resq.backend.incident.entity.Incident;
import com.resq.backend.incident.entity.IncidentUpdate;

import java.time.ZoneOffset;

public final class IncidentMapper {

    private IncidentMapper() {
    }

    public static IncidentResponse toResponse(Incident incident) {
        return new IncidentResponse(
            incident.getId(),
            incident.getReferenceCode(),
            incident.getTitle(),
            incident.getCategory(),
            incident.getDescription(),
            incident.getSeverity(),
            incident.getSeverityLevel(),
            incident.getStatus(),
            incident.getLocationAddress(),
            incident.getLatitude(),
            incident.getLongitude(),
            incident.getCreatedAt().toInstant(ZoneOffset.UTC),
            incident.getUpdatedAt().toInstant(ZoneOffset.UTC),
            incident.getVersion()
        );
    }

    public static IncidentSummaryResponse toSummary(Incident incident) {
        return new IncidentSummaryResponse(
            incident.getId(),
            incident.getReferenceCode(),
            incident.getTitle(),
            incident.getCategory(),
            incident.getSeverity(),
            incident.getSeverityLevel(),
            incident.getStatus(),
            incident.getLocationAddress(),
            incident.getCreatedAt().toInstant(ZoneOffset.UTC),
            incident.getUpdatedAt().toInstant(ZoneOffset.UTC)
        );
    }

    public static IncidentUpdateResponse toUpdateResponse(
            IncidentUpdate update
    ) {
        return new IncidentUpdateResponse(
            update.getId(),
            update.getPreviousStatus(),
            update.getNewStatus(),
            update.getMessage(),
            update.getCreatedAt().toInstant(ZoneOffset.UTC)
        );
    }
}
