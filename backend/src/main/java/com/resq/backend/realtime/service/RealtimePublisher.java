package com.resq.backend.realtime.service;

import com.resq.backend.realtime.dto.RealtimeEvent;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
public class RealtimePublisher {

    private final SimpMessagingTemplate messaging;

    public RealtimePublisher(
        SimpMessagingTemplate messaging
    ) {
        this.messaging = messaging;
    }

    public void notifyUser(Long userId, String type) {
        messaging.convertAndSendToUser(
            userId.toString(),
            "/queue/updates",
            RealtimeEvent.create(type)
        );
    }
}