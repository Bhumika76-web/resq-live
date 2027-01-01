package com.resq.backend.responder.algorithm;

public final class ResponderMatchingAlgorithm {

    private static final double MAX_DISTANCE_KM = 50;

    private ResponderMatchingAlgorithm() {
    }

    public record MatchScore(
            double score,
            double distanceKm,
            double proximityContribution,
            double specializationContribution,
            double workloadContribution,
            double readinessContribution
    ) {
    }

    public static MatchScore calculate(
            double distanceKm,
            boolean specializationMatches,
            int activeAssignments,
            int maxAssignments,
            int readinessScore
    ) {
        if (!Double.isFinite(distanceKm)
                || distanceKm < 0
                || maxAssignments < 1
                || activeAssignments < 0
                || readinessScore < 0
                || readinessScore > 100) {

            throw new IllegalArgumentException(
                    "Invalid responder matching inputs"
            );
        }

        if (!specializationMatches
                || activeAssignments >= maxAssignments) {

            throw new IllegalArgumentException(
                    "Responder is not eligible"
            );
        }

        double proximity = 40 * Math.max(
                0,
                1 - distanceKm / MAX_DISTANCE_KM
        );

        double specialization = 30;

        double workload = 20 * (
                1 - (double) activeAssignments / maxAssignments
        );

        double readiness = readinessScore / 10.0;

        double total =
                proximity
                + specialization
                + workload
                + readiness;

        return new MatchScore(
                round(total),
                distanceKm,
                proximity,
                specialization,
                workload,
                readiness
        );
    }

    private static double round(double value) {
        return Math.round(value * 100.0) / 100.0;
    }
}
