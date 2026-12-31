
package com.resq.backend.auth.dto;

import com.resq.backend.user.entity.Role;

public record LoginResponse(
        String accessToken,
        String tokenType,
        long expiresIn,
        Long userId,
        String fullName,
        String email,
        Role role
) {
}
