package com.resq.backend.responder.dto;

import jakarta.validation.constraints.*;

public record AssignResponderRequest(
        @NotNull @Positive Long responderId,
        @NotNull @PositiveOrZero Long version
) {}
