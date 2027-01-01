package com.resq.backend.responder.algorithm;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class ResponderMatchingAlgorithmTest {

    @Test
    void identicalCoordinatesHaveZeroDistance() {
        assertEquals(
                0,
                HaversineDistance.calculate(
                        27.176670, 78.008075,
                        27.176670, 78.008075
                ),
                0.000001
        );
    }

    @Test
    void calculatesKnownDistance() {
        assertEquals(
                111.195,
                HaversineDistance.calculate(0, 0, 0, 1),
                0.01
        );
    }

    @Test
    void rejectsInvalidCoordinates() {
        assertThrows(
                IllegalArgumentException.class,
                () -> HaversineDistance.calculate(
                        100, 0, 0, 0
                )
        );
    }

    @Test
    void idealResponderScoresOneHundred() {
        var result = ResponderMatchingAlgorithm.calculate(
                0, true, 0, 3, 100
        );

        assertEquals(100, result.score(), 0.001);
    }

    @Test
    void nearerResponderScoresHigher() {
        var near = ResponderMatchingAlgorithm.calculate(
                2, true, 0, 3, 95
        );

        var far = ResponderMatchingAlgorithm.calculate(
                20, true, 0, 3, 95
        );

        assertTrue(near.score() > far.score());
    }

    @Test
    void lowerWorkloadScoresHigher() {
        var free = ResponderMatchingAlgorithm.calculate(
                5, true, 0, 3, 95
        );

        var busy = ResponderMatchingAlgorithm.calculate(
                5, true, 2, 3, 95
        );

        assertTrue(free.score() > busy.score());
    }

    @Test
    void rejectsResponderAtMaximumCapacity() {
        assertThrows(
                IllegalArgumentException.class,
                () -> ResponderMatchingAlgorithm.calculate(
                        5, true, 3, 3, 95
                )
        );
    }

    @Test
    void rejectsIncorrectSpecialization() {
        assertThrows(
                IllegalArgumentException.class,
                () -> ResponderMatchingAlgorithm.calculate(
                        5, false, 0, 3, 95
                )
        );
    }

    @Test
    void distantResponderHasZeroProximityScore() {
        var result = ResponderMatchingAlgorithm.calculate(
                100, true, 0, 3, 100
        );

        assertEquals(
                0,
                result.proximityContribution(),
                0.001
        );

        assertEquals(60, result.score(), 0.001);
    }

    @Test
    void rejectsInvalidReadiness() {
        assertThrows(
                IllegalArgumentException.class,
                () -> ResponderMatchingAlgorithm.calculate(
                        5, true, 0, 3, 101
                )
        );
    }
}
