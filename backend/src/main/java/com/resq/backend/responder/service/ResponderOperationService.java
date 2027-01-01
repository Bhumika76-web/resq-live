package com.resq.backend.responder.service;

import com.resq.backend.responder.dto.*;
import com.resq.backend.responder.entity.*;
import com.resq.backend.responder.repository.*;
import com.resq.backend.incident.dto.IncidentMapper;
import com.resq.backend.incident.entity.*;
import com.resq.backend.incident.repository.*;
import com.resq.backend.user.entity.*;
import com.resq.backend.user.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Objects;

@Service
public class ResponderOperationService {

    private final com.resq.backend.realtime.service.IncidentRealtime realtime;

    private final AssignmentRepository assignments;
    private final IncidentRepository incidents;
    private final IncidentUpdateRepository updates;
    private final UserRepository users;

    public ResponderOperationService(
        AssignmentRepository assignments,
        IncidentRepository incidents,
        IncidentUpdateRepository updates,
        UserRepository users,
        com.resq.backend.realtime.service.IncidentRealtime realtime
    ) {
        this.realtime = realtime;
        this.assignments = assignments;
        this.incidents = incidents;
        this.updates = updates;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public List<ResponderOperationResponse> list(Long userId) {
        requireResponder(userId);

        return assignments
            .findByResponder_User_IdOrderByAssignedAtDesc(userId)
            .stream()
            .map(this::toResponse)
            .toList();
    }

    @Transactional
    public ResponderOperationResponse start(
        Long userId,
        Long assignmentId,
        OperationRequest request
    ) {
        User responder = requireResponder(userId);

        Assignment assignment = requireAssignment(
            userId, assignmentId, request.version()
        );

        Incident incident = assignment.getIncident();

        if (assignment.getStatus() != AssignmentStatus.ASSIGNED
            || incident.getStatus() != IncidentStatus.ASSIGNED) {
            throw failure(
                HttpStatus.CONFLICT,
                "Operation cannot be started"
            );
        }

        assignment.start();
        incident.transitionTo(IncidentStatus.IN_PROGRESS);

        incidents.saveAndFlush(incident);
        assignments.saveAndFlush(assignment);

        updates.save(new IncidentUpdate(
            incident,
            responder,
            IncidentStatus.ASSIGNED,
            IncidentStatus.IN_PROGRESS,
            "Responder started the operation."
        ));

        realtime.changed(incident.getReportedBy().getId(), userId);
        return toResponse(assignment);
    }

    @Transactional
    public ResponderOperationResponse complete(
        Long userId,
        Long assignmentId,
        OperationRequest request
    ) {
        User responder = requireResponder(userId);

        Assignment assignment = requireAssignment(
            userId, assignmentId, request.version()
        );

        Incident incident = assignment.getIncident();

        if (assignment.getStatus() != AssignmentStatus.IN_PROGRESS
            || incident.getStatus() != IncidentStatus.IN_PROGRESS) {
            throw failure(
                HttpStatus.CONFLICT,
                "Operation cannot be completed"
            );
        }

        String notes = request.resolutionNotes() == null
            ? "" : request.resolutionNotes().strip();

        if (notes.length() < 10 || notes.length() > 2000) {
            throw failure(
                HttpStatus.BAD_REQUEST,
                "Resolution notes must contain 10 to 2000 characters"
            );
        }

        assignment.complete(notes);
        incident.transitionTo(IncidentStatus.RESOLVED);

        incidents.saveAndFlush(incident);
        assignments.saveAndFlush(assignment);

        updates.save(new IncidentUpdate(
            incident,
            responder,
            IncidentStatus.IN_PROGRESS,
            IncidentStatus.RESOLVED,
            "Responder completed the operation. Awaiting administrative closure."
        ));

        realtime.changed(incident.getReportedBy().getId(), userId);
        return toResponse(assignment);
    }

    private Assignment requireAssignment(
        Long userId,
        Long assignmentId,
        Long version
    ) {
        Assignment assignment = assignments
            .findByIdAndResponder_User_Id(assignmentId, userId)
            .orElseThrow(() -> failure(
                HttpStatus.NOT_FOUND,
                "Assignment not found"
            ));

        if (!Objects.equals(assignment.getVersion(), version)) {
            throw failure(
                HttpStatus.CONFLICT,
                "Assignment changed. Refresh and retry."
            );
        }

        return assignment;
    }

    private User requireResponder(Long userId) {
        User user = users.findById(userId)
            .orElseThrow(() -> failure(
                HttpStatus.UNAUTHORIZED,
                "Account not available"
            ));

        if (user.getAccountStatus() != AccountStatus.ACTIVE) {
            throw failure(
                HttpStatus.UNAUTHORIZED,
                "Account is not active"
            );
        }

        if (user.getRole() != Role.RESPONDER) {
            throw failure(
                HttpStatus.FORBIDDEN,
                "Responder access required"
            );
        }

        return user;
    }

    private ResponderOperationResponse toResponse(Assignment a) {
        return new ResponderOperationResponse(
            a.getId(),
            IncidentMapper.toResponse(a.getIncident()),
            a.getStatus(),
            a.getMatchingScore(),
            a.getDistanceKm(),
            instant(a.getAssignedAt()),
            instant(a.getStartedAt()),
            instant(a.getCompletedAt()),
            a.getResolutionNotes(),
            a.getVersion()
        );
    }

    private Instant instant(LocalDateTime value) {
        return value == null
            ? null
            : value.toInstant(ZoneOffset.UTC);
    }

    private ResponseStatusException failure(
        HttpStatus status,
        String message
    ) {
        return new ResponseStatusException(status, message);
    }
}
