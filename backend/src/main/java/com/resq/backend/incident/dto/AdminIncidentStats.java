package com.resq.backend.incident.dto;

public record AdminIncidentStats(
        long total,
        long reported,
        long verified,
        long assigned,
        long inProgress,
        long resolved,
        long closed,
        long rejected,
        long active
) {}
