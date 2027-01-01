package com.resq.backend.incident.entity;

import com.resq.backend.user.entity.User;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.UUID;

@Entity
@Table(name = "incidents")
public class Incident {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "reference_code",
            nullable = false,
            unique = true,
            length = 40,
            updatable = false)
    private String referenceCode;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "reported_by",
                nullable = false,
                updatable = false)
    private User reportedBy;

    @Column(nullable = false, length = 150)
    private String title;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private IncidentCategory category;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private int severity;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private IncidentStatus status = IncidentStatus.REPORTED;

    @Column(name = "location_address",
            nullable = false,
            length = 500)
    private String locationAddress;

    @Column(precision = 9, scale = 6)
    private BigDecimal latitude;

    @Column(precision = 9, scale = 6)
    private BigDecimal longitude;

    @Column(name = "created_at",
            nullable = false,
            updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @Version
    @Column(nullable = false)
    private Long version;

    protected Incident() {
    }

    public Incident(
            User reportedBy,
            String title,
            IncidentCategory category,
            String description,
            int severity,
            String locationAddress,
            BigDecimal latitude,
            BigDecimal longitude
    ) {
        SeverityLevel.fromScore(severity);

        this.reportedBy = reportedBy;
        this.title = title;
        this.category = category;
        this.description = description;
        this.severity = severity;
        this.locationAddress = locationAddress;
        this.latitude = latitude;
        this.longitude = longitude;
        this.status = IncidentStatus.REPORTED;
        this.referenceCode = "RQ-" + UUID.randomUUID();
    }

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC);
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now(ZoneOffset.UTC);
    }

    public Long getId() {
        return id;
    }

    public String getReferenceCode() {
        return referenceCode;
    }

    public User getReportedBy() {
        return reportedBy;
    }

    public String getTitle() {
        return title;
    }

    public IncidentCategory getCategory() {
        return category;
    }

    public String getDescription() {
        return description;
    }

    public int getSeverity() {
        return severity;
    }

    public SeverityLevel getSeverityLevel() {
        return SeverityLevel.fromScore(severity);
    }

    public IncidentStatus getStatus() {
        return status;
    }

    public String getLocationAddress() {
        return locationAddress;
    }

    public BigDecimal getLatitude() {
        return latitude;
    }

    public BigDecimal getLongitude() {
        return longitude;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public Long getVersion() {
        return version;
    }

    public void transitionTo(IncidentStatus nextStatus) {
        if (nextStatus == null) {
            throw new IllegalArgumentException(
                    "Next status is required"
            );
        }

        boolean allowed = switch (status) {
            case REPORTED ->
                    nextStatus == IncidentStatus.VERIFIED
                    || nextStatus == IncidentStatus.REJECTED;

            case VERIFIED ->
                    nextStatus == IncidentStatus.ASSIGNED;

            case ASSIGNED ->
                    nextStatus == IncidentStatus.IN_PROGRESS;

            case IN_PROGRESS ->
                    nextStatus == IncidentStatus.RESOLVED;

            case RESOLVED ->
                    nextStatus == IncidentStatus.CLOSED;

            case CLOSED, REJECTED -> false;
        };

        if (!allowed) {
            throw new IllegalStateException(
                    "Invalid incident status transition"
            );
        }

        this.status = nextStatus;
    }
}
