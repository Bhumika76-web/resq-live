
package com.resq.backend.security;

import com.resq.backend.user.entity.AccountStatus;
import com.resq.backend.user.entity.Role;
import com.resq.backend.user.entity.User;
import com.resq.backend.user.repository.UserRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.oauth2.jwt.Jwt;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AccountTokenValidatorTest {

    private UserRepository userRepository;
    private AccountTokenValidator validator;

    @BeforeEach
    void setUp() {

        userRepository = mock(UserRepository.class);

        validator = new AccountTokenValidator(
                userRepository
        );
    }

    private Jwt createToken(String subject, String role) {

        return Jwt.withTokenValue("test-token")
                .header("alg", "HS256")
                .subject(subject)
                .issuedAt(Instant.now())
                .expiresAt(Instant.now().plusSeconds(900))
                .claim("roles", List.of(role))
                .build();
    }

    private User createUser(AccountStatus status, Role role) {

        User user = mock(User.class);

        when(user.getAccountStatus()).thenReturn(status);
        when(user.getRole()).thenReturn(role);

        return user;
    }

    @Test
    void shouldAcceptActiveAccountWithMatchingRole() {

        User user = createUser(
                AccountStatus.ACTIVE,
                Role.CITIZEN
        );

        when(userRepository.findById(1L))
                .thenReturn(Optional.of(user));

        assertFalse(
                validator.validate(
                    createToken("1", "CITIZEN")
                ).hasErrors()
        );
    }

    @Test
    void shouldRejectSuspendedAccount() {

        User user = createUser(
                AccountStatus.SUSPENDED,
                Role.CITIZEN
        );

        when(userRepository.findById(1L))
                .thenReturn(Optional.of(user));

        assertTrue(
                validator.validate(
                    createToken("1", "CITIZEN")
                ).hasErrors()
        );
    }

    @Test
    void shouldRejectDisabledAccount() {

        User user = createUser(
                AccountStatus.DISABLED,
                Role.CITIZEN
        );

        when(userRepository.findById(1L))
                .thenReturn(Optional.of(user));

        assertTrue(
                validator.validate(
                    createToken("1", "CITIZEN")
                ).hasErrors()
        );
    }

    @Test
    void shouldRejectOutdatedRole() {

        User user = createUser(
                AccountStatus.ACTIVE,
                Role.CITIZEN
        );

        when(userRepository.findById(1L))
                .thenReturn(Optional.of(user));

        assertTrue(
                validator.validate(
                    createToken("1", "ADMIN")
                ).hasErrors()
        );
    }

    @Test
    void shouldRejectDeletedAccount() {

        when(userRepository.findById(1L))
                .thenReturn(Optional.empty());

        assertTrue(
                validator.validate(
                    createToken("1", "CITIZEN")
                ).hasErrors()
        );
    }

    @Test
    void shouldRejectInvalidUserId() {

        assertTrue(
                validator.validate(
                    createToken("invalid-id", "CITIZEN")
                ).hasErrors()
        );

        verifyNoInteractions(userRepository);
    }
}
