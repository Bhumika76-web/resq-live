package com.resq.backend.incident.dto;

import com.resq.backend.incident.entity.IncidentCategory;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public record CreateIncidentRequest(

    @NotBlank(message = "Incident title is required")
    @Size(min = 5, max = 150,
          message = "Title must contain 5 to 150 characters")
    String title,

    @NotNull(message = "Incident category is required")
    IncidentCategory category,

    @NotBlank(message = "Description is required")
    @Size(min = 10, max = 5000,
          message = "Description must contain 10 to 5000 characters")
    String description,

    @NotNull(message = "Severity is required")
    @Min(value = 1, message = "Minimum severity is 1")
    @Max(value = 10, message = "Maximum severity is 10")
    Integer severity,

    @NotBlank(message = "Incident location is required")
    @Size(min = 5, max = 500,
          message = "Address must contain 5 to 500 characters")
    String locationAddress,

    @DecimalMin(value = "-90.0",
                message = "Latitude must be at least -90")
    @DecimalMax(value = "90.0",
                message = "Latitude must not exceed 90")
    @Digits(integer = 3, fraction = 6)
    BigDecimal latitude,

    @DecimalMin(value = "-180.0",
                message = "Longitude must be at least -180")
    @DecimalMax(value = "180.0",
                message = "Longitude must not exceed 180")
    @Digits(integer = 3, fraction = 6)
    BigDecimal longitude

) {
    public CreateIncidentRequest {
        title = title == null ? null : title.strip();
        description = description == null ? null : description.strip();
        locationAddress = locationAddress == null
                ? null : locationAddress.strip();
    }

    @JsonIgnore
    @AssertTrue(message = "Latitude and longitude must be provided together")
    public boolean isCoordinatePairValid() {
        return (latitude == null && longitude == null)
                || (latitude != null && longitude != null);
    }
}
