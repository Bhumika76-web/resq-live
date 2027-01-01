package com.resq.backend.realtime.config;

import com.resq.backend.realtime.security.WebSocketAuthInterceptor;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.*;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig
    implements WebSocketMessageBrokerConfigurer {

    private final WebSocketAuthInterceptor authentication;
    private final String allowedOrigin;

    public WebSocketConfig(
        WebSocketAuthInterceptor authentication,
        @Value("${app.websocket.allowed-origin:http://localhost:5173}")
        String allowedOrigin
    ) {
        this.authentication = authentication;
        this.allowedOrigin = allowedOrigin;
    }

    @Override
    public void configureMessageBroker(
        MessageBrokerRegistry registry
    ) {
        registry.enableSimpleBroker("/queue");
        registry.setApplicationDestinationPrefixes("/app");
        registry.setUserDestinationPrefix("/user");
    }

    @Override
    public void registerStompEndpoints(
        StompEndpointRegistry registry
    ) {
        registry.addEndpoint("/ws")
            .setAllowedOrigins(allowedOrigin);
    }

    @Override
    public void configureClientInboundChannel(
        ChannelRegistration registration
    ) {
        registration.interceptors(authentication);
    }

    @Override
    public void configureWebSocketTransport(
        WebSocketTransportRegistration registration
    ) {
        registration.setMessageSizeLimit(16 * 1024);
        registration.setSendBufferSizeLimit(128 * 1024);
        registration.setSendTimeLimit(10000);
    }
}