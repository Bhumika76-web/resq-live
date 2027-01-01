package com.resq.backend.incident.service;

import com.resq.backend.incident.dto.*;
import com.resq.backend.incident.entity.*;
import com.resq.backend.incident.repository.*;
import com.resq.backend.user.entity.User;
import com.resq.backend.user.entity.Role;
import com.resq.backend.user.entity.AccountStatus;
import com.resq.backend.user.repository.UserRepository;

import jakarta.validation.Validator;
import jakarta.validation.ConstraintViolationException;

import org.springframework.data.domain.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class IncidentService {

    private final com.resq.backend.realtime.service.IncidentRealtime realtime;

    private final IncidentRepository incidentRepository;
    private final IncidentUpdateRepository updateRepository;
    private final UserRepository userRepository;
    private final Validator validator;

    public IncidentService(
            IncidentRepository incidentRepository,
            IncidentUpdateRepository updateRepository,
            UserRepository userRepository,
            Validator validator,
        com.resq.backend.realtime.service.IncidentRealtime realtime
    ) {
        this.realtime = realtime;
        this.incidentRepository = incidentRepository;
        this.updateRepository = updateRepository;
        this.userRepository = userRepository;
        this.validator = validator;
    }

    @Transactional
    public IncidentResponse createIncident(
            Long userId,
            CreateIncidentRequest request
    ) {
        User citizen = requireCitizen(userId);

        if (request == null) {
            throw new IllegalArgumentException(
                    "Incident request is required"
            );
        }

        var violations = validator.validate(request);

        if (!violations.isEmpty()) {
            throw new ConstraintViolationException(violations);
        }

        Incident incident = new Incident(
                citizen,
                request.title(),
                request.category(),
                request.description(),
                request.severity(),
                request.locationAddress(),
                request.latitude(),
                request.longitude()
        );

        Incident saved = incidentRepository.saveAndFlush(incident);

        IncidentUpdate initialUpdate = new IncidentUpdate(
                saved,
                citizen,
                null,
                IncidentStatus.REPORTED,
                "Incident report submitted successfully."
        );

        updateRepository.save(initialUpdate);

        realtime.changed(citizen.getId());
        return IncidentMapper.toResponse(saved);
    }

    @Transactional(readOnly = true)
    public PageResponse<IncidentSummaryResponse> getMyIncidents(
            Long userId,
            IncidentStatus status,
            int page,
            int size
    ) {
        requireCitizen(userId);

        Pageable pageable = createPageable(page, size);

        Page<Incident> incidents;

        if (status == null) {
            incidents = incidentRepository.findByReportedBy_Id(
                    userId, pageable
            );
        } else {
            incidents =
                incidentRepository.findByReportedBy_IdAndStatus(
                    userId, status, pageable
                );
        }

        return PageResponse.from(
                incidents.map(IncidentMapper::toSummary)
        );
    }

    @Transactional(readOnly = true)
    public IncidentResponse getMyIncident(
            Long userId,
            Long incidentId
    ) {
        requireCitizen(userId);

        Incident incident = requireOwnedIncident(
                userId, incidentId
        );

        return IncidentMapper.toResponse(incident);
    }

    @Transactional(readOnly = true)
    public PageResponse<IncidentUpdateResponse> getMyIncidentHistory(
            Long userId,
            Long incidentId,
            int page,
            int size
    ) {
        requireCitizen(userId);
        requireOwnedIncident(userId, incidentId);

        validatePagination(page, size);

        Pageable pageable = PageRequest.of(page, size);

        return PageResponse.from(
                updateRepository
                    .findByIncident_IdOrderByCreatedAtAscIdAsc(
                        incidentId, pageable
                    )
                    .map(IncidentMapper::toUpdateResponse)
        );
    }

    private User requireCitizen(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Account not available"
                ));

        if (user.getAccountStatus() != AccountStatus.ACTIVE) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Account is not active"
            );
        }

        if (user.getRole() != Role.CITIZEN) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Citizen access required"
            );
        }

        return user;
    }

    private Incident requireOwnedIncident(
            Long userId,
            Long incidentId
    ) {
        return incidentRepository
                .findByIdAndReportedBy_Id(incidentId, userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Incident not found"
                ));
    }

    private Pageable createPageable(int page, int size) {
        validatePagination(page, size);

        return PageRequest.of(
                page,
                size,
                Sort.by(
                    Sort.Order.desc("createdAt"),
                    Sort.Order.desc("id")
                )
        );
    }

    private void validatePagination(int page, int size) {
        if (page < 0 || size < 1 || size > 100) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid pagination parameters"
            );
        }
    }
}
