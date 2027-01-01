package com.resq.backend.incident.service;

import com.resq.backend.incident.dto.*;
import com.resq.backend.incident.entity.*;
import com.resq.backend.incident.repository.*;
import com.resq.backend.user.entity.*;
import com.resq.backend.user.repository.UserRepository;

import org.springframework.data.domain.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Objects;

@Service
public class AdminIncidentService {

    private final com.resq.backend.realtime.service.IncidentRealtime realtime;

    private final IncidentRepository incidentRepository;
    private final IncidentUpdateRepository updateRepository;
    private final UserRepository userRepository;
    private final IncidentPriorityService priorityService;

    public AdminIncidentService(
            IncidentRepository incidentRepository,
            IncidentUpdateRepository updateRepository,
            UserRepository userRepository,
            IncidentPriorityService priorityService,
        com.resq.backend.realtime.service.IncidentRealtime realtime
    ) {
        this.realtime = realtime;
        this.incidentRepository = incidentRepository;
        this.updateRepository = updateRepository;
        this.userRepository = userRepository;
        this.priorityService = priorityService;
    }

    @Transactional(readOnly = true)
    public AdminIncidentStats getStats(Long adminId) {

        requireAdmin(adminId);

        long reported = count(IncidentStatus.REPORTED);
        long verified = count(IncidentStatus.VERIFIED);
        long assigned = count(IncidentStatus.ASSIGNED);
        long inProgress = count(IncidentStatus.IN_PROGRESS);
        long resolved = count(IncidentStatus.RESOLVED);
        long closed = count(IncidentStatus.CLOSED);
        long rejected = count(IncidentStatus.REJECTED);

        return new AdminIncidentStats(
                reported + verified + assigned + inProgress
                    + resolved + closed + rejected,
                reported,
                verified,
                assigned,
                inProgress,
                resolved,
                closed,
                rejected,
                reported + verified + assigned + inProgress
        );
    }

    @Transactional(readOnly = true)
    public PageResponse<AdminIncidentResponse> getIncidents(
            Long adminId,
            IncidentStatus status,
            IncidentCategory category,
            String search,
            int page,
            int size
    ) {
        requireAdmin(adminId);
        validatePagination(page, size);

        String query = search == null
                ? ""
                : search.strip().toLowerCase(Locale.ROOT);

        if (query.length() > 200) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Search query is too long"
            );
        }

        Instant now = Instant.now();

        List<AdminIncidentResponse> results =
                incidentRepository.findAll()
                .stream()
                .filter(i -> status == null
                        || i.getStatus() == status)
                .filter(i -> category == null
                        || i.getCategory() == category)
                .filter(i -> matchesSearch(i, query))
                .map(i -> toAdminResponse(i, now))
                .sorted(
                    Comparator
                        .comparingInt(
                            (AdminIncidentResponse r) ->
                                isActive(r.incident().status())
                                ? 0 : 1
                        )
                        .thenComparing(
                            Comparator.comparingDouble(
                                (AdminIncidentResponse r) ->
                                    r.priority().score()
                            ).reversed()
                        )
                        .thenComparing(
                            r -> r.incident().createdAt()
                        )
                        .thenComparing(
                            r -> r.incident().id()
                        )
                )
                .toList();

        Pageable pageable = PageRequest.of(page, size);

        int start = (int) Math.min(
                pageable.getOffset(),
                results.size()
        );

        int end = Math.min(start + size, results.size());

        return PageResponse.from(
                new PageImpl<>(
                        results.subList(start, end),
                        pageable,
                        results.size()
                )
        );
    }

    @Transactional(readOnly = true)
    public AdminIncidentResponse getIncident(
            Long adminId,
            Long incidentId
    ) {
        requireAdmin(adminId);

        return toAdminResponse(
                requireIncident(incidentId),
                Instant.now()
        );
    }

    @Transactional(readOnly = true)
    public PageResponse<IncidentUpdateResponse> getHistory(
            Long adminId,
            Long incidentId,
            int page,
            int size
    ) {
        requireAdmin(adminId);
        requireIncident(incidentId);
        validatePagination(page, size);

        return PageResponse.from(
                updateRepository
                    .findByIncident_IdOrderByCreatedAtAscIdAsc(
                        incidentId,
                        PageRequest.of(page, size)
                    )
                    .map(IncidentMapper::toUpdateResponse)
        );
    }

    @Transactional
    public AdminIncidentResponse updateStatus(
            Long adminId,
            Long incidentId,
            UpdateIncidentStatusRequest request
    ) {
        User admin = requireAdmin(adminId);
        Incident incident = requireIncident(incidentId);

        if (!Objects.equals(
                incident.getVersion(),
                request.version()
        )) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Incident was updated. Refresh and try again."
            );
        }

        IncidentStatus next = request.status();

        if (next != IncidentStatus.VERIFIED
                && next != IncidentStatus.REJECTED
                && next != IncidentStatus.CLOSED) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "This status requires a dedicated workflow"
            );
        }

        String message = request.message().strip();

        if (message.length() < 5 || message.length() > 1000) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid update message"
            );
        }

        IncidentStatus previous = incident.getStatus();

        try {
            incident.transitionTo(next);
        } catch (IllegalStateException exception) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Invalid transition from "
                    + previous + " to " + next
            );
        }

        Incident saved =
                incidentRepository.saveAndFlush(incident);

        updateRepository.save(
                new IncidentUpdate(
                        saved,
                        admin,
                        previous,
                        next,
                        message
                )
        );

        realtime.changed(saved.getReportedBy().getId());
        return toAdminResponse(saved, Instant.now());
    }

    private AdminIncidentResponse toAdminResponse(
            Incident incident,
            Instant now
    ) {
        Instant evaluatedAt = isActive(incident.getStatus())
                ? now
                : incident.getUpdatedAt()
                    .toInstant(ZoneOffset.UTC);

        var priority = priorityService.calculate(
                incident.getSeverity(),
                incident.getCategory(),
                incident.getCreatedAt()
                    .toInstant(ZoneOffset.UTC),
                evaluatedAt
        );

        return new AdminIncidentResponse(
                IncidentMapper.toResponse(incident),
                priority
        );
    }

    private boolean matchesSearch(
            Incident incident,
            String query
    ) {
        return query.isEmpty()
                || contains(incident.getTitle(), query)
                || contains(incident.getReferenceCode(), query)
                || contains(incident.getLocationAddress(), query);
    }

    private boolean contains(String value, String query) {
        return value != null
                && value.toLowerCase(Locale.ROOT)
                    .contains(query);
    }

    private boolean isActive(IncidentStatus status) {
        return switch (status) {
            case REPORTED, VERIFIED,
                 ASSIGNED, IN_PROGRESS -> true;
            default -> false;
        };
    }

    private long count(IncidentStatus status) {
        return incidentRepository.countByStatus(status);
    }

    private Incident requireIncident(Long incidentId) {
        return incidentRepository.findById(incidentId)
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Incident not found"
                    )
                );
    }

    private User requireAdmin(Long adminId) {
        User user = userRepository.findById(adminId)
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Account not available"
                    )
                );

        if (user.getAccountStatus() != AccountStatus.ACTIVE) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Account is not active"
            );
        }

        if (user.getRole() != Role.ADMIN) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Administrator access required"
            );
        }

        return user;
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
