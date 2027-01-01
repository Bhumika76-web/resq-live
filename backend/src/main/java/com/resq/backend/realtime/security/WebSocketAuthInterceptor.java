package com.resq.backend.realtime.security;

import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.List;

@Component
public class WebSocketAuthInterceptor implements ChannelInterceptor {

    private final JwtDecoder jwtDecoder;

    public WebSocketAuthInterceptor(JwtDecoder jwtDecoder) {
        this.jwtDecoder = jwtDecoder;
    }

    @Override
    public Message<?> preSend(
        Message<?> message,
        MessageChannel channel
    ) {
        StompHeaderAccessor accessor =
            MessageHeaderAccessor.getAccessor(
                message,
                StompHeaderAccessor.class
            );

        if (accessor == null || accessor.getCommand() == null) {
            return message;
        }

        StompCommand command = accessor.getCommand();

        if (command == StompCommand.CONNECT
            || command == StompCommand.STOMP) {

            String authorization =
                accessor.getFirstNativeHeader("Authorization");

            if (authorization == null
                || !authorization.startsWith("Bearer ")) {
                throw new AccessDeniedException(
                    "Authentication required"
                );
            }

            Jwt jwt = jwtDecoder.decode(
                authorization.substring(7)
            );

            accessor.setUser(
                new JwtAuthenticationToken(
                    jwt,
                    List.of(),
                    jwt.getSubject()
                )
            );

            accessor.removeNativeHeader("Authorization");

            return message;
        }

        if (command == StompCommand.DISCONNECT) {
            return message;
        }

        if (!(accessor.getUser()
            instanceof JwtAuthenticationToken authentication)) {
            throw new AccessDeniedException(
                "Authentication required"
            );
        }

        Instant expiry = authentication.getToken().getExpiresAt();

        if (expiry == null || !expiry.isAfter(Instant.now())) {
            throw new AccessDeniedException("Token expired");
        }

        if (command == StompCommand.SUBSCRIBE) {
            if (!"/user/queue/updates".equals(
                accessor.getDestination()
            )) {
                throw new AccessDeniedException(
                    "Subscription not permitted"
                );
            }

            return message;
        }

        if (command == StompCommand.UNSUBSCRIBE) {
            return message;
        }

        throw new AccessDeniedException(
            "Client command not permitted"
        );
    }
}