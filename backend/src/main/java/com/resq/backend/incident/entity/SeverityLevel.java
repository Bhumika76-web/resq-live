package com.resq.backend.incident.entity;

public enum SeverityLevel {
    LOW,
    MODERATE,
    HIGH,
    CRITICAL;

    public static SeverityLevel fromScore(int score) {
        if (score < 1 || score > 10) {
            throw new IllegalArgumentException(
                    "Severity must be between 1 and 10"
            );
        }

        if (score <= 3) {
            return LOW;
        }

        if (score <= 6) {
            return MODERATE;
        }

        if (score <= 8) {
            return HIGH;
        }

        return CRITICAL;
    }
}
