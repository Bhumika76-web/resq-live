
package com.resq.backend.auth.dto;

import com.resq.backend.user.entity.Role;
import java.time.LocalDateTime;

public record RegisterResponse(
        Long id,
        String fullName,
        String email,
        Role role,
        LocalDateTime createdAt,
        String message
) {
}
