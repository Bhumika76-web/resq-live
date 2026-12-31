package com.resq.backend.auth.service;

import com.resq.backend.auth.dto.*;
import com.resq.backend.common.exception.DuplicateEmailException;
import com.resq.backend.common.exception.InvalidCredentialsException;
import com.resq.backend.security.JwtService;
import com.resq.backend.user.entity.AccountStatus;
import com.resq.backend.user.entity.User;
import com.resq.backend.user.repository.UserRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.dao.DataIntegrityViolationException;

import java.util.Locale;
import java.nio.charset.StandardCharsets;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final String dummyPasswordHash;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.dummyPasswordHash =
                passwordEncoder.encode(
                    java.util.UUID.randomUUID().toString()
                );
    }

    @Transactional
    public RegisterResponse register(RegisterRequest request) {

        String email = request.email()
                .trim()
                .toLowerCase(Locale.ROOT);

        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateEmailException();
        }

        if (request.password()
                .getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new IllegalArgumentException(
                    "Password must not exceed 72 UTF-8 bytes"
            );
        }

        String passwordHash =
                passwordEncoder.encode(request.password());

        User user = new User(
                request.fullName().trim(),
                email,
                passwordHash,
                request.phone()
        );

        User savedUser;

        try {
            savedUser = userRepository.saveAndFlush(user);
        } catch (DataIntegrityViolationException exception) {
            if (exception.getMostSpecificCause()
                    instanceof java.sql.SQLException sqlException
                    && sqlException.getErrorCode() == 1062) {
                throw new DuplicateEmailException();
            }

            throw exception;
        }

        return new RegisterResponse(
                savedUser.getId(),
                savedUser.getFullName(),
                savedUser.getEmail(),
                savedUser.getRole(),
                savedUser.getCreatedAt(),
                "Account registered successfully"
        );
    }

    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {

        String email = request.email()
                .trim()
                .toLowerCase(Locale.ROOT);

        if (request.password()
                .getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new InvalidCredentialsException();
        }

        User user = userRepository
                .findByEmailIgnoreCase(email)
                .orElse(null);

        String hash = user == null
                ? dummyPasswordHash
                : user.getPasswordHash();

        boolean passwordMatches =
                passwordEncoder.matches(request.password(), hash);

        if (user == null
                || !passwordMatches
                || user.getAccountStatus() != AccountStatus.ACTIVE) {
            throw new InvalidCredentialsException();
        }

        String token = jwtService.generateToken(user);

        return new LoginResponse(
                token,
                "Bearer",
                jwtService.getExpirationSeconds(),
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole()
        );
    }
}
