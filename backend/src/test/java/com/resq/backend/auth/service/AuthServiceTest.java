
package com.resq.backend.auth.service;

import com.resq.backend.auth.dto.*;
import com.resq.backend.common.exception.DuplicateEmailException;
import com.resq.backend.common.exception.InvalidCredentialsException;
import com.resq.backend.security.JwtService;
import com.resq.backend.user.entity.AccountStatus;
import com.resq.backend.user.entity.Role;
import com.resq.backend.user.entity.User;
import com.resq.backend.user.repository.UserRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AuthServiceTest {

    private UserRepository userRepository;
    private PasswordEncoder passwordEncoder;
    private JwtService jwtService;
    private AuthService authService;

    @BeforeEach
    void setUp() {

        userRepository = mock(UserRepository.class);
        passwordEncoder = mock(PasswordEncoder.class);
        jwtService = mock(JwtService.class);

        when(passwordEncoder.encode(anyString()))
                .thenReturn("encoded-password");

        authService = new AuthService(
                userRepository,
                passwordEncoder,
                jwtService
        );
    }

    private User createMockUser() {

        User user = mock(User.class);

        when(user.getId()).thenReturn(1L);
        when(user.getFullName()).thenReturn("Demo Citizen");
        when(user.getEmail()).thenReturn("citizen@example.com");
        when(user.getPasswordHash()).thenReturn("encoded-password");
        when(user.getRole()).thenReturn(Role.CITIZEN);
        when(user.getAccountStatus()).thenReturn(AccountStatus.ACTIVE);

        return user;
    }

    @Test
    void shouldRegisterCitizenSuccessfully() {

        RegisterRequest request = new RegisterRequest(
                "Demo Citizen",
                "citizen@example.com",
                "DemoPassword123",
                "9876543210"
        );

        when(userRepository.existsByEmailIgnoreCase(
                request.email()
        )).thenReturn(false);

        when(userRepository.saveAndFlush(any(User.class)))
                .thenAnswer(invocation ->
                    invocation.getArgument(0)
                );

        RegisterResponse response =
                authService.register(request);

        assertEquals(Role.CITIZEN, response.role());
        assertEquals(request.email(), response.email());

        verify(passwordEncoder)
                .encode(request.password());

        verify(userRepository).saveAndFlush(
                argThat(user ->
                    user.getRole() == Role.CITIZEN
                    && "encoded-password".equals(
                        user.getPasswordHash()
                    )
                )
        );
    }

    @Test
    void shouldRejectDuplicateEmail() {

        RegisterRequest request = new RegisterRequest(
                "Demo Citizen",
                "citizen@example.com",
                "DemoPassword123",
                null
        );

        when(userRepository.existsByEmailIgnoreCase(
                request.email()
        )).thenReturn(true);

        assertThrows(
                DuplicateEmailException.class,
                () -> authService.register(request)
        );

        verify(userRepository, never())
                .saveAndFlush(any(User.class));
    }

    @Test
    void shouldLoginSuccessfully() {

        User user = createMockUser();

        LoginRequest request = new LoginRequest(
                "citizen@example.com",
                "DemoPassword123"
        );

        when(userRepository.findByEmailIgnoreCase(
                request.email()
        )).thenReturn(Optional.of(user));

        when(passwordEncoder.matches(
                request.password(),
                user.getPasswordHash()
        )).thenReturn(true);

        when(jwtService.generateToken(user))
                .thenReturn("mock-jwt-token");

        when(jwtService.getExpirationSeconds())
                .thenReturn(900L);

        LoginResponse response =
                authService.login(request);

        assertEquals("mock-jwt-token", response.accessToken());
        assertEquals("Bearer", response.tokenType());
        assertEquals(900L, response.expiresIn());
        assertEquals(Role.CITIZEN, response.role());
    }

    @Test
    void shouldRejectIncorrectPassword() {

        User user = createMockUser();

        LoginRequest request = new LoginRequest(
                "citizen@example.com",
                "WrongPassword123"
        );

        when(userRepository.findByEmailIgnoreCase(
                request.email()
        )).thenReturn(Optional.of(user));

        when(passwordEncoder.matches(
                request.password(),
                user.getPasswordHash()
        )).thenReturn(false);

        assertThrows(
                InvalidCredentialsException.class,
                () -> authService.login(request)
        );

        verify(jwtService, never())
                .generateToken(any(User.class));
    }

    @Test
    void shouldRejectUnknownEmail() {

        LoginRequest request = new LoginRequest(
                "unknown@example.com",
                "DemoPassword123"
        );

        when(userRepository.findByEmailIgnoreCase(
                request.email()
        )).thenReturn(Optional.empty());

        assertThrows(
                InvalidCredentialsException.class,
                () -> authService.login(request)
        );

        verify(jwtService, never())
                .generateToken(any(User.class));
    }

    @Test
    void shouldRejectSuspendedAccount() {

        User user = createMockUser();

        when(user.getAccountStatus())
                .thenReturn(AccountStatus.SUSPENDED);

        LoginRequest request = new LoginRequest(
                "citizen@example.com",
                "DemoPassword123"
        );

        when(userRepository.findByEmailIgnoreCase(
                request.email()
        )).thenReturn(Optional.of(user));

        when(passwordEncoder.matches(
                request.password(),
                user.getPasswordHash()
        )).thenReturn(true);

        assertThrows(
                InvalidCredentialsException.class,
                () -> authService.login(request)
        );

        verify(jwtService, never())
                .generateToken(any(User.class));
    }
}
