package com.resq.backend.incident.service;

import com.resq.backend.incident.entity.IncidentCategory;
import org.junit.jupiter.api.Test;

import java.time.Instant;

import static org.junit.jupiter.api.Assertions.*;

class IncidentPriorityServiceTest {

    private final IncidentPriorityService service =
            new IncidentPriorityService();

    private final Instant start =
            Instant.parse("2026-01-01T10:00:00Z");

    @Test
    void calculatesExpectedPriority() {
        var result = service.calculate(
                8,
                IncidentCategory.FIRE,
                start,
                start.plusSeconds(1800)
        );

        assertEquals(69.25, result.score(), 0.01);
        assertEquals("HIGH", result.level());
    }

    @Test
    void waitingTimeIncreasesPriority() {
        var initial = service.calculate(
                5, IncidentCategory.FLOOD, start, start
        );

        var later = service.calculate(
                5, IncidentCategory.FLOOD,
                start, start.plusSeconds(3600)
        );

        assertTrue(later.score() > initial.score());
    }

    @Test
    void maximumPriorityDoesNotExceed100() {
        var result = service.calculate(
                10, IncidentCategory.FIRE,
                start, start.plusSeconds(86400)
        );

        assertEquals(100.0, result.score(), 0.01);
        assertEquals("CRITICAL", result.level());
    }

    @Test
    void categoryInfluencesPriority() {
        var fire = service.calculate(
                5, IncidentCategory.FIRE, start, start
        );

        var other = service.calculate(
                5, IncidentCategory.OTHER, start, start
        );

        assertTrue(fire.score() > other.score());
    }

    @Test
    void rejectsInvalidSeverity() {
        assertThrows(
                IllegalArgumentException.class,
                () -> service.calculate(
                        11, IncidentCategory.FIRE,
                        start, start
                )
        );
    }

    @Test
    void futureTimestampDoesNotCreateNegativeWaitingScore() {
        var result = service.calculate(
                5, IncidentCategory.FIRE,
                start, start.minusSeconds(60)
        );

        assertEquals(
                0.0,
                result.waitingContribution(),
                0.01
        );
    }

    @Test
    void waitingContributionIsCapped() {
        var result = service.calculate(
                5, IncidentCategory.FLOOD,
                start, start.plusSeconds(86400)
        );

        assertEquals(
                25.0,
                result.waitingContribution(),
                0.01
        );
    }
}
