package com.resq.backend.responder.dto;

import com.resq.backend.responder.algorithm.ResponderMatchingAlgorithm.MatchScore;

public record ResponderRecommendation(
        Long responderId,
        String fullName,
        double latitude,
        double longitude,
        int activeAssignments,
        int maxActiveAssignments,
        int readinessScore,
        MatchScore matching
) {}
