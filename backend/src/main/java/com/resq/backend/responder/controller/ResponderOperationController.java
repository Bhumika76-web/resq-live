package com.resq.backend.responder.controller;

import com.resq.backend.responder.dto.*;
import com.resq.backend.responder.service.ResponderOperationService;

import jakarta.validation.Valid;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/responder/assignments")
public class ResponderOperationController {

    private final ResponderOperationService service;

    public ResponderOperationController(
        ResponderOperationService service
    ) {
        this.service = service;
    }

    @GetMapping
    public List<ResponderOperationResponse> list(
        @AuthenticationPrincipal Jwt jwt
    ) {
        return service.list(Long.valueOf(jwt.getSubject()));
    }

    @PatchMapping("/{id}/start")
    public ResponderOperationResponse start(
        @AuthenticationPrincipal Jwt jwt,
        @PathVariable Long id,
        @Valid @RequestBody OperationRequest request
    ) {
        return service.start(
            Long.valueOf(jwt.getSubject()), id, request
        );
    }

    @PatchMapping("/{id}/complete")
    public ResponderOperationResponse complete(
        @AuthenticationPrincipal Jwt jwt,
        @PathVariable Long id,
        @Valid @RequestBody OperationRequest request
    ) {
        return service.complete(
            Long.valueOf(jwt.getSubject()), id, request
        );
    }
}
