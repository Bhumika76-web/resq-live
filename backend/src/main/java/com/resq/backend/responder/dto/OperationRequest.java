package com.resq.backend.responder.dto;

import jakarta.validation.constraints.*;

public record OperationRequest(
    @NotNull @PositiveOrZero Long version,
    @Size(max = 2000) String resolutionNotes
) {}
