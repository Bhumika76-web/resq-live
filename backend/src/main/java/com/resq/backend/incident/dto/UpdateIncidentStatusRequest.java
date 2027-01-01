package com.resq.backend.incident.dto;

import com.resq.backend.incident.entity.IncidentStatus;
import jakarta.validation.constraints.*;

public record UpdateIncidentStatusRequest(

        @NotNull
        IncidentStatus status,

        @NotBlank
        @Size(min = 5, max = 1000)
        String message,

        @NotNull
        @PositiveOrZero
        Long version

) {}
