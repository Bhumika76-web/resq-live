package com.resq.backend.incident.controller;

import com.resq.backend.incident.dto.*;
import com.resq.backend.incident.entity.*;
import com.resq.backend.incident.service.AdminIncidentService;

import jakarta.validation.Valid;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/incidents")
public class AdminIncidentController {

    private final AdminIncidentService service;

    public AdminIncidentController(
            AdminIncidentService service
    ) {
        this.service = service;
    }

    @GetMapping
    public PageResponse<AdminIncidentResponse> getIncidents(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(required = false)
                IncidentStatus status,
            @RequestParam(required = false)
                IncidentCategory category,
            @RequestParam(required = false)
                String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return service.getIncidents(
                userId(jwt),
                status,
                category,
                search,
                page,
                size
        );
    }

    @GetMapping("/stats")
    public AdminIncidentStats getStats(
            @AuthenticationPrincipal Jwt jwt
    ) {
        return service.getStats(userId(jwt));
    }

    @GetMapping("/{incidentId}")
    public AdminIncidentResponse getIncident(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long incidentId
    ) {
        return service.getIncident(
                userId(jwt), incidentId
        );
    }

    @GetMapping("/{incidentId}/history")
    public PageResponse<IncidentUpdateResponse> getHistory(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long incidentId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return service.getHistory(
                userId(jwt), incidentId, page, size
        );
    }

    @PatchMapping("/{incidentId}/status")
    public AdminIncidentResponse updateStatus(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long incidentId,
            @Valid @RequestBody
                UpdateIncidentStatusRequest request
    ) {
        return service.updateStatus(
                userId(jwt), incidentId, request
        );
    }

    private Long userId(Jwt jwt) {
        return Long.valueOf(jwt.getSubject());
    }
}
