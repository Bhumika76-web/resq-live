package com.resq.backend.responder.controller;

import com.resq.backend.responder.dto.*;
import com.resq.backend.responder.service.ResponderAssignmentService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/incidents/{incidentId}")
public class ResponderAssignmentController {

    private final ResponderAssignmentService service;

    public ResponderAssignmentController(
            ResponderAssignmentService service
    ) {
        this.service = service;
    }

    @GetMapping("/recommendations")
    public List<ResponderRecommendation> recommend(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long incidentId
    ) {
        return service.recommend(
                Long.valueOf(jwt.getSubject()),
                incidentId
        );
    }

    @PostMapping("/assignment")
    @ResponseStatus(HttpStatus.CREATED)
    public AssignmentResponse assign(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long incidentId,
            @Valid @RequestBody AssignResponderRequest request
    ) {
        return service.assign(
                Long.valueOf(jwt.getSubject()),
                incidentId,
                request
        );
    }

    @GetMapping("/assignment")
    public AssignmentResponse getAssignment(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long incidentId
    ) {
        return service.getAssignment(
                Long.valueOf(jwt.getSubject()),
                incidentId
        );
    }
}
