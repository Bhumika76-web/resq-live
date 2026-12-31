
package com.resq.backend.auth.dto;

import jakarta.validation.constraints.*;
import com.fasterxml.jackson.annotation.JsonProperty;

public record RegisterRequest(

        @NotBlank(message = "Full name is required")
        @Size(min = 2, max = 120)
        String fullName,

        @NotBlank(message = "Email is required")
        @Email(message = "Enter a valid email address")
        @Size(max = 254)
        String email,

        @NotBlank(message = "Password is required")
        @Size(min = 8, max = 72,
              message = "Password must contain 8 to 72 characters")
        @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
        String password,

        @Pattern(
            regexp = "^\\+?[0-9]{10,15}$",
            message = "Enter a valid phone number"
        )
        String phone

) {
}
