package com.resq.backend.incident.repository;

import com.resq.backend.incident.entity.IncidentUpdate;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface IncidentUpdateRepository
        extends JpaRepository<IncidentUpdate, Long> {

    Page<IncidentUpdate>
        findByIncident_IdOrderByCreatedAtAscIdAsc(
                Long incidentId,
                Pageable pageable
        );
}
