package com.resq.backend.responder.service;

import com.resq.backend.responder.algorithm.*;
import com.resq.backend.responder.dto.*;
import com.resq.backend.responder.entity.*;
import com.resq.backend.responder.repository.*;

import com.resq.backend.incident.entity.*;
import com.resq.backend.incident.repository.*;

import com.resq.backend.user.entity.*;
import com.resq.backend.user.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.ZoneOffset;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;

@Service
public class ResponderAssignmentService {

    private final com.resq.backend.realtime.service.IncidentRealtime realtime;

    private static final List<AssignmentStatus> ACTIVE_STATUSES =
            List.of(
                AssignmentStatus.ASSIGNED,
                AssignmentStatus.IN_PROGRESS
            );

    private final ResponderProfileRepository profiles;
    private final AssignmentRepository assignments;
    private final IncidentRepository incidents;
    private final IncidentUpdateRepository updates;
    private final UserRepository users;

    public ResponderAssignmentService(
            ResponderProfileRepository profiles,
            AssignmentRepository assignments,
            IncidentRepository incidents,
            IncidentUpdateRepository updates,
            UserRepository users,
        com.resq.backend.realtime.service.IncidentRealtime realtime
    ) {
        this.realtime = realtime;
        this.profiles = profiles;
        this.assignments = assignments;
        this.incidents = incidents;
        this.updates = updates;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public List<ResponderRecommendation> recommend(
            Long adminId,
            Long incidentId
    ) {
        requireAdmin(adminId);

        Incident incident = requireIncident(incidentId);
        validateIncident(incident);

        return profiles
                .findByAvailability(ResponderAvailability.AVAILABLE)
                .stream()
                .map(profile -> evaluate(incident, profile))
                .filter(Objects::nonNull)
                .sorted(
                    Comparator.comparingDouble(
                        (ResponderRecommendation r) ->
                            r.matching().score()
                    ).reversed()
                    .thenComparingDouble(
                        r -> r.matching().distanceKm()
                    )
                    .thenComparing(
                        ResponderRecommendation::responderId
                    )
                )
                .toList();
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public AssignmentResponse assign(
            Long adminId,
            Long incidentId,
            AssignResponderRequest request
    ) {
        User admin = requireAdmin(adminId);

        ResponderProfile profile = profiles
                .findByIdForUpdate(request.responderId())
                .orElseThrow(() -> failure(
                    HttpStatus.NOT_FOUND,
                    "Responder profile not found"
                ));

        Incident incident = requireIncident(incidentId);

        if (!Objects.equals(
                incident.getVersion(),
                request.version()
        )) {
            throw failure(
                HttpStatus.CONFLICT,
                "Incident changed. Refresh and retry."
            );
        }

        validateIncident(incident);

        if (assignments.existsByIncident_Id(incidentId)) {
            throw failure(
                HttpStatus.CONFLICT,
                "Incident already has an assignment"
            );
        }

        ResponderRecommendation recommendation =
                evaluate(incident, profile);

        if (recommendation == null) {
            throw failure(
                HttpStatus.CONFLICT,
                "Responder is no longer eligible"
            );
        }

        incident.transitionTo(IncidentStatus.ASSIGNED);

        incidents.saveAndFlush(incident);

        Assignment assignment = new Assignment(
                incident,
                profile,
                admin,
                decimal(recommendation.matching().score(), 2),
                decimal(recommendation.matching().distanceKm(), 3)
        );

        Assignment saved = assignments.saveAndFlush(assignment);

        updates.save(
            new IncidentUpdate(
                incident,
                admin,
                IncidentStatus.VERIFIED,
                IncidentStatus.ASSIGNED,
                "Assigned to " + profile.getUser().getFullName()
                    + " with matching score "
                    + saved.getMatchingScore() + "/100."
            )
        );

        realtime.changed(incident.getReportedBy().getId(), profile.getUser().getId());
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public AssignmentResponse getAssignment(
            Long adminId,
            Long incidentId
    ) {
        requireAdmin(adminId);
        requireIncident(incidentId);

        return assignments.findByIncident_Id(incidentId)
                .map(this::toResponse)
                .orElseThrow(() -> failure(
                    HttpStatus.NOT_FOUND,
                    "Assignment not found"
                ));
    }

    private ResponderRecommendation evaluate(
            Incident incident,
            ResponderProfile profile
    ) {
        User responder = profile.getUser();

        if (responder.getRole() != Role.RESPONDER
                || responder.getAccountStatus() != AccountStatus.ACTIVE
                || profile.getAvailability()
                    != ResponderAvailability.AVAILABLE
                || profile.getLatitude() == null
                || profile.getLongitude() == null
                || !profile.getSpecializations()
                    .contains(incident.getCategory())) {
            return null;
        }

        long active = assignments.countByResponder_IdAndStatusIn(
                profile.getId(),
                ACTIVE_STATUSES
        );

        if (active >= profile.getMaxActiveAssignments()) {
            return null;
        }

        double distance = HaversineDistance.calculate(
                incident.getLatitude().doubleValue(),
                incident.getLongitude().doubleValue(),
                profile.getLatitude().doubleValue(),
                profile.getLongitude().doubleValue()
        );

        var score = ResponderMatchingAlgorithm.calculate(
                distance,
                true,
                (int) active,
                profile.getMaxActiveAssignments(),
                profile.getReadinessScore()
        );

        return new ResponderRecommendation(
                profile.getId(),
                responder.getFullName(),
                profile.getLatitude().doubleValue(),
                profile.getLongitude().doubleValue(),
                (int) active,
                profile.getMaxActiveAssignments(),
                profile.getReadinessScore(),
                score
        );
    }

    private void validateIncident(Incident incident) {
        if (incident.getStatus() != IncidentStatus.VERIFIED) {
            throw failure(
                HttpStatus.CONFLICT,
                "Only verified incidents can be assigned"
            );
        }

        if (incident.getLatitude() == null
                || incident.getLongitude() == null) {
            throw failure(
                HttpStatus.BAD_REQUEST,
                "Incident requires geographical coordinates"
            );
        }
    }

    private Incident requireIncident(Long id) {
        return incidents.findById(id)
                .orElseThrow(() -> failure(
                    HttpStatus.NOT_FOUND,
                    "Incident not found"
                ));
    }

    private User requireAdmin(Long id) {
        User user = users.findById(id)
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

        if (user.getRole() != Role.ADMIN) {
            throw failure(
                HttpStatus.FORBIDDEN,
                "Administrator access required"
            );
        }

        return user;
    }

    private AssignmentResponse toResponse(Assignment a) {
        return new AssignmentResponse(
                a.getId(),
                a.getIncident().getId(),
                a.getIncident().getTitle(),
                a.getIncident().getStatus(),
                a.getResponder().getId(),
                a.getResponder().getUser().getFullName(),
                a.getStatus(),
                a.getMatchingScore(),
                a.getDistanceKm(),
                a.getAssignedAt().toInstant(ZoneOffset.UTC),
                a.getIncident().getVersion(),
                a.getVersion()
        );
    }

    private BigDecimal decimal(double value, int scale) {
        return BigDecimal.valueOf(value)
                .setScale(scale, RoundingMode.HALF_UP);
    }

    private ResponseStatusException failure(
            HttpStatus status,
            String message
    ) {
        return new ResponseStatusException(status, message);
    }
}
