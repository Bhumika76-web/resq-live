package com.resq.backend.incident.controller;

import com.resq.backend.incident.dto.*;
import com.resq.backend.incident.entity.IncidentStatus;
import com.resq.backend.incident.service.IncidentService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.net.URI;

@RestController
@RequestMapping("/api/citizen/incidents")
public class CitizenIncidentController {

    private final IncidentService incidentService;

    public CitizenIncidentController(
            IncidentService incidentService
    ) {
        this.incidentService = incidentService;
    }

    @PostMapping
    public ResponseEntity<IncidentResponse> createIncident(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody CreateIncidentRequest request
    ) {
        IncidentResponse response =
                incidentService.createIncident(
                    getUserId(jwt), request
                );

        URI location = URI.create(
                "/api/citizen/incidents/" + response.id()
        );

        return ResponseEntity.created(location).body(response);
    }

    @GetMapping
    public PageResponse<IncidentSummaryResponse> getMyIncidents(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(required = false) IncidentStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return incidentService.getMyIncidents(
                getUserId(jwt), status, page, size
        );
    }

    @GetMapping("/{incidentId}")
    public IncidentResponse getMyIncident(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long incidentId
    ) {
        return incidentService.getMyIncident(
                getUserId(jwt), incidentId
        );
    }

    @GetMapping("/{incidentId}/history")
    public PageResponse<IncidentUpdateResponse> getHistory(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long incidentId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return incidentService.getMyIncidentHistory(
                getUserId(jwt), incidentId, page, size
        );
    }

    private Long getUserId(Jwt jwt) {
        return Long.valueOf(jwt.getSubject());
    }
}
