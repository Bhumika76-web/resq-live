package com.resq.backend.security;

import com.resq.backend.user.entity.AccountStatus;
import com.resq.backend.user.entity.User;
import com.resq.backend.user.repository.UserRepository;

import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class AccountTokenValidator
        implements OAuth2TokenValidator<Jwt> {

    private final UserRepository userRepository;

    public AccountTokenValidator(
            UserRepository userRepository
    ) {
        this.userRepository = userRepository;
    }

    @Override
    public OAuth2TokenValidatorResult validate(Jwt jwt) {

        Long userId;

        try {
            userId = Long.valueOf(jwt.getSubject());
        } catch (NumberFormatException exception) {
            return invalidToken();
        }

        User user = userRepository.findById(userId)
                .orElse(null);

        if (user == null
                || user.getAccountStatus() != AccountStatus.ACTIVE) {
            return invalidToken();
        }

        List<String> roles =
                jwt.getClaimAsStringList("roles");

        if (roles == null
                || !roles.equals(List.of(user.getRole().name()))) {
            return invalidToken();
        }

        return OAuth2TokenValidatorResult.success();
    }

    private OAuth2TokenValidatorResult invalidToken() {

        return OAuth2TokenValidatorResult.failure(
                new OAuth2Error(
                    "invalid_token",
                    "Account or permissions are no longer valid",
                    null
                )
        );
    }
}
