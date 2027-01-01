package com.resq.backend.incident.repository;

import com.resq.backend.incident.entity.Incident;
import com.resq.backend.incident.entity.IncidentCategory;
import com.resq.backend.incident.entity.IncidentStatus;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface IncidentRepository
        extends JpaRepository<Incident, Long> {

    Optional<Incident> findByReferenceCode(
            String referenceCode
    );

    Optional<Incident> findByIdAndReportedBy_Id(
            Long id,
            Long userId
    );

    Page<Incident> findByReportedBy_Id(
            Long userId,
            Pageable pageable
    );

    Page<Incident> findByReportedBy_IdAndStatus(
            Long userId,
            IncidentStatus status,
            Pageable pageable
    );

    Page<Incident> findByStatus(
            IncidentStatus status,
            Pageable pageable
    );

    Page<Incident> findByCategory(
            IncidentCategory category,
            Pageable pageable
    );

    long countByReportedBy_Id(Long userId);

    long countByReportedBy_IdAndStatus(
            Long userId,
            IncidentStatus status
    );

    long countByStatus(IncidentStatus status);
}
