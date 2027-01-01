package com.resq.backend.auth.controller;

import com.resq.backend.auth.dto.*;
import com.resq.backend.auth.service.AuthService;
import com.resq.backend.auth.service.RefreshSessionService;

import jakarta.validation.Valid;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.Duration;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private static final String COOKIE = "resq_refresh";

    private final AuthService authService;
    private final RefreshSessionService sessions;
    private final boolean secureCookie;

    public AuthController(
        AuthService authService,
        RefreshSessionService sessions,
        @Value("${app.auth.cookie-secure:true}")
        boolean secureCookie
    ) {
        this.authService = authService;
        this.sessions = sessions;
        this.secureCookie = secureCookie;
    }

    @PostMapping("/register")
    public ResponseEntity<RegisterResponse> register(
        @Valid @RequestBody RegisterRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(
        @Valid @RequestBody LoginRequest request,
        @CookieValue(name = COOKIE, required = false)
        String previousToken
    ) {
        LoginResponse login = authService.login(request);
        sessions.revoke(previousToken);
        return response(sessions.create(login));
    }

    @PostMapping("/refresh")
    public ResponseEntity<LoginResponse> refresh(
        @CookieValue(name = COOKIE, required = false)
        String token,
        @RequestHeader(name = "X-ResQ-Session", required = false)
        String marker
    ) {
        requireMarker(marker);
        return response(sessions.refresh(token));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(
        @CookieValue(name = COOKIE, required = false)
        String token,
        @RequestHeader(name = "X-ResQ-Session", required = false)
        String marker
    ) {
        requireMarker(marker);
        sessions.revoke(token);

        return ResponseEntity.noContent()
            .header(HttpHeaders.SET_COOKIE, cookie("", 0))
            .header(HttpHeaders.CACHE_CONTROL, "no-store")
            .build();
    }

    private ResponseEntity<LoginResponse> response(
        RefreshSessionService.SessionResult result
    ) {
        return ResponseEntity.ok()
            .header(
                HttpHeaders.SET_COOKIE,
                cookie(result.refreshToken(), result.maxAge())
            )
            .header(HttpHeaders.CACHE_CONTROL, "no-store")
            .body(result.login());
    }

    private String cookie(String token, long maxAge) {
        return ResponseCookie.from(COOKIE, token)
            .httpOnly(true)
            .secure(secureCookie)
            .sameSite("Strict")
            .path("/api/auth")
            .maxAge(Duration.ofSeconds(maxAge))
            .build()
            .toString();
    }

    private void requireMarker(String marker) {
        if (!"1".equals(marker)) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Invalid session request"
            );
        }
    }
}