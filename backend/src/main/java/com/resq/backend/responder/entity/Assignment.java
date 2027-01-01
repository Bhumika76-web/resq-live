package com.resq.backend.responder.entity;

import com.resq.backend.incident.entity.Incident;
import com.resq.backend.user.entity.User;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.ZoneOffset;

@Entity
@Table(name = "assignments")
public class Assignment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "incident_id", nullable = false, unique = true)
    private Incident incident;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "responder_id", nullable = false)
    private ResponderProfile responder;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "assigned_by", nullable = false)
    private User assignedBy;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private AssignmentStatus status;

    @Column(name = "matching_score", precision = 5, scale = 2,
            nullable = false)
    private BigDecimal matchingScore;

    @Column(name = "distance_km", precision = 10, scale = 3,
            nullable = false)
    private BigDecimal distanceKm;

    @Column(name = "assigned_at", nullable = false, updatable = false)
    private LocalDateTime assignedAt;

    @Column(name = "started_at")
    private LocalDateTime startedAt;

    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    @Column(name = "resolution_notes", length = 2000)
    private String resolutionNotes;

    @Version
    @Column(nullable = false)
    private Long version;

    protected Assignment() {}

    public Assignment(
            Incident incident,
            ResponderProfile responder,
            User assignedBy,
            BigDecimal matchingScore,
            BigDecimal distanceKm
    ) {
        this.incident = incident;
        this.responder = responder;
        this.assignedBy = assignedBy;
        this.matchingScore = matchingScore;
        this.distanceKm = distanceKm;
        this.status = AssignmentStatus.ASSIGNED;
    }

    @PrePersist
    protected void onCreate() {
        assignedAt = LocalDateTime.now(ZoneOffset.UTC);
    }

    public Long getId() { return id; }
    public Incident getIncident() { return incident; }
    public ResponderProfile getResponder() { return responder; }
    public User getAssignedBy() { return assignedBy; }
    public AssignmentStatus getStatus() { return status; }
    public BigDecimal getMatchingScore() { return matchingScore; }
    public BigDecimal getDistanceKm() { return distanceKm; }
    public LocalDateTime getAssignedAt() { return assignedAt; }
    public LocalDateTime getStartedAt() { return startedAt; }
    public LocalDateTime getCompletedAt() { return completedAt; }
    public String getResolutionNotes() { return resolutionNotes; }
    public Long getVersion() { return version; }

    public void start() {
        if (status != AssignmentStatus.ASSIGNED) {
            throw new IllegalStateException("Assignment cannot be started");
        }

        status = AssignmentStatus.IN_PROGRESS;
        startedAt = LocalDateTime.now(ZoneOffset.UTC);
    }

    public void complete(String notes) {
        if (status != AssignmentStatus.IN_PROGRESS) {
            throw new IllegalStateException("Assignment cannot be completed");
        }

        if (notes == null || notes.strip().length() < 10
                || notes.strip().length() > 2000) {
            throw new IllegalArgumentException("Invalid resolution notes");
        }

        status = AssignmentStatus.COMPLETED;
        completedAt = LocalDateTime.now(ZoneOffset.UTC);
        resolutionNotes = notes.strip();
    }
}
