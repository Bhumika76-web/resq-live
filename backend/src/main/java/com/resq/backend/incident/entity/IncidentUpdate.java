package com.resq.backend.incident.entity;

import com.resq.backend.user.entity.User;
import jakarta.persistence.*;

import java.time.LocalDateTime;
import java.time.ZoneOffset;

@Entity
@Table(name = "incident_updates")
public class IncidentUpdate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "incident_id",
                nullable = false,
                updatable = false)
    private Incident incident;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "updated_by",
                nullable = false,
                updatable = false)
    private User updatedBy;

    @Enumerated(EnumType.STRING)
    @Column(name = "previous_status",
            length = 30,
            updatable = false)
    private IncidentStatus previousStatus;

    @Enumerated(EnumType.STRING)
    @Column(name = "new_status",
            nullable = false,
            length = 30,
            updatable = false)
    private IncidentStatus newStatus;

    @Column(nullable = false,
            length = 1000,
            updatable = false)
    private String message;

    @Column(name = "created_at",
            nullable = false,
            updatable = false)
    private LocalDateTime createdAt;

    protected IncidentUpdate() {
    }

    public IncidentUpdate(
            Incident incident,
            User updatedBy,
            IncidentStatus previousStatus,
            IncidentStatus newStatus,
            String message
    ) {
        this.incident = incident;
        this.updatedBy = updatedBy;
        this.previousStatus = previousStatus;
        this.newStatus = newStatus;
        this.message = message;
    }

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now(ZoneOffset.UTC);
    }

    public Long getId() {
        return id;
    }

    public Incident getIncident() {
        return incident;
    }

    public User getUpdatedBy() {
        return updatedBy;
    }

    public IncidentStatus getPreviousStatus() {
        return previousStatus;
    }

    public IncidentStatus getNewStatus() {
        return newStatus;
    }

    public String getMessage() {
        return message;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
