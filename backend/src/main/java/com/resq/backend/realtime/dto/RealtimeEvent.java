package com.resq.backend.realtime.dto;

import java.time.Instant;
import java.util.UUID;

public record RealtimeEvent(
    String eventId,
    String type,
    Instant occurredAt
) {
    public static RealtimeEvent create(String type) {
        return new RealtimeEvent(
            UUID.randomUUID().toString(),
            type,
            Instant.now()
        );
    }
}