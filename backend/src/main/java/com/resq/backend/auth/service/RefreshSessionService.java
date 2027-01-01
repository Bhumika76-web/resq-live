package com.resq.backend.auth.service;

import com.resq.backend.auth.dto.LoginResponse;
import com.resq.backend.auth.entity.RefreshSession;
import com.resq.backend.auth.repository.RefreshSessionRepository;
import com.resq.backend.security.JwtService;
import com.resq.backend.user.entity.*;
import com.resq.backend.user.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.security.MessageDigest;
import java.security.SecureRandom;
import java.nio.charset.StandardCharsets;
import java.time.*;
import java.util.Base64;
import java.util.HexFormat;

@Service
public class RefreshSessionService {

    private final RefreshSessionRepository sessions;
    private final UserRepository users;
    private final JwtService jwt;
    private final SecureRandom random = new SecureRandom();

    public RefreshSessionService(
        RefreshSessionRepository sessions,
        UserRepository users,
        JwtService jwt
    ) {
        this.sessions = sessions;
        this.users = users;
        this.jwt = jwt;
    }

    public record SessionResult(
        LoginResponse login,
        String refreshToken,
        long maxAge
    ) {}

    @Transactional
    public SessionResult create(LoginResponse login) {
        User user = users.findById(login.userId())
            .orElseThrow(this::unauthorized);

        if (user.getAccountStatus() != AccountStatus.ACTIVE) {
            throw unauthorized();
        }

        String token = generate();
        LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC);

        sessions.save(new RefreshSession(
            user,
            hash(token),
            now,
            now.plusDays(7)
        ));

        return new SessionResult(login, token, 604800);
    }

    @Transactional
    public SessionResult refresh(String token) {
        if (token == null || token.length() != 43) {
            throw unauthorized();
        }

        RefreshSession session = sessions
            .findForUpdate(hash(token))
            .orElseThrow(this::unauthorized);

        LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC);
        User user = session.getUser();

        if (!session.isValid(now)
            || user.getAccountStatus() != AccountStatus.ACTIVE) {
            throw unauthorized();
        }

        String replacement = generate();
        session.rotate(hash(replacement));

        LoginResponse login = new LoginResponse(
            jwt.generateToken(user),
            "Bearer",
            jwt.getExpirationSeconds(),
            user.getId(),
            user.getFullName(),
            user.getEmail(),
            user.getRole()
        );

        long remaining = Duration.between(
            now, session.getExpiresAt()
        ).toSeconds();

        return new SessionResult(
            login, replacement, Math.max(1, remaining)
        );
    }

    @Transactional
    public void revoke(String token) {
        if (token == null || token.length() != 43) {
            return;
        }

        sessions.findForUpdate(hash(token))
            .ifPresent(session ->
                session.revoke(
                    LocalDateTime.now(ZoneOffset.UTC)
                )
            );
    }

    private String generate() {
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);

        return Base64.getUrlEncoder()
            .withoutPadding()
            .encodeToString(bytes);
    }

    private String hash(String token) {
        try {
            return HexFormat.of().formatHex(
                MessageDigest.getInstance("SHA-256")
                    .digest(token.getBytes(StandardCharsets.UTF_8))
            );
        } catch (java.security.NoSuchAlgorithmException ex) {
            throw new IllegalStateException(ex);
        }
    }

    private ResponseStatusException unauthorized() {
        return new ResponseStatusException(
            HttpStatus.UNAUTHORIZED,
            "Session expired or invalid"
        );
    }
}