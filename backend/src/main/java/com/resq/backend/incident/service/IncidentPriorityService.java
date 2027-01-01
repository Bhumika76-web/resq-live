package com.resq.backend.incident.service;

import com.resq.backend.incident.entity.IncidentCategory;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.Objects;

@Service
public class IncidentPriorityService {

    public record PriorityResult(
            double score,
            String level,
            double severityContribution,
            double waitingContribution,
            int categoryContribution
    ) {}

    public PriorityResult calculate(
            int severity,
            IncidentCategory category,
            Instant reportedAt,
            Instant evaluatedAt
    ) {
        if (severity < 1 || severity > 10) {
            throw new IllegalArgumentException(
                    "Severity must be between 1 and 10"
            );
        }

        Objects.requireNonNull(category);
        Objects.requireNonNull(reportedAt);
        Objects.requireNonNull(evaluatedAt);

        double waitingMinutes = Math.max(
                0,
                Duration.between(
                        reportedAt,
                        evaluatedAt
                ).toSeconds() / 60.0
        );

        double severityPoints = severity * 6.0;

        double waitingPoints =
                Math.min(waitingMinutes / 120.0, 1.0) * 25.0;

        int categoryPoints = switch (category) {
            case MEDICAL_EMERGENCY, FIRE,
                 EARTHQUAKE, TSUNAMI -> 15;

            case FLOOD, CYCLONE,
                 LANDSLIDE, TORNADO -> 12;

            case ACCIDENT -> 10;

            case OTHER -> 5;
        };

        double score = Math.round(
                (severityPoints
                + waitingPoints
                + categoryPoints) * 100.0
        ) / 100.0;

        String level = score >= 80 ? "CRITICAL"
                : score >= 60 ? "HIGH"
                : score >= 35 ? "MODERATE"
                : "LOW";

        return new PriorityResult(
                score,
                level,
                severityPoints,
                waitingPoints,
                categoryPoints
        );
    }
}
