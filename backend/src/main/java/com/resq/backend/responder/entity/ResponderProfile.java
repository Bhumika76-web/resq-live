package com.resq.backend.responder.entity;

import com.resq.backend.user.entity.User;
import com.resq.backend.incident.entity.IncidentCategory;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "responder_profiles")
public class ResponderProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ResponderAvailability availability;

    @Column(precision = 9, scale = 6)
    private BigDecimal latitude;

    @Column(precision = 9, scale = 6)
    private BigDecimal longitude;

    @Column(name = "max_active_assignments", nullable = false)
    private int maxActiveAssignments;

    @Column(name = "readiness_score", nullable = false)
    private int readinessScore;

    @ElementCollection
    @CollectionTable(
        name = "responder_specializations",
        joinColumns = @JoinColumn(name = "responder_id")
    )
    @Enumerated(EnumType.STRING)
    @Column(name = "category", nullable = false, length = 30)
    private Set<IncidentCategory> specializations = new HashSet<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @Version
    @Column(nullable = false)
    private Long version;

    protected ResponderProfile() {}

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now(ZoneOffset.UTC);
        updatedAt = createdAt;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now(ZoneOffset.UTC);
    }

    public Long getId() { return id; }
    public User getUser() { return user; }

    public ResponderAvailability getAvailability() {
        return availability;
    }

    public BigDecimal getLatitude() { return latitude; }
    public BigDecimal getLongitude() { return longitude; }

    public int getMaxActiveAssignments() {
        return maxActiveAssignments;
    }

    public int getReadinessScore() {
        return readinessScore;
    }

    public Set<IncidentCategory> getSpecializations() {
        return Set.copyOf(specializations);
    }

    public Long getVersion() { return version; }
}
