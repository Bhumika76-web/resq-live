package com.resq.backend.responder.repository;

import com.resq.backend.responder.entity.*;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface AssignmentRepository
        extends JpaRepository<Assignment, Long> {

    boolean existsByIncident_Id(Long incidentId);

    Optional<Assignment> findByIncident_Id(Long incidentId);

    long countByResponder_IdAndStatusIn(
            Long responderId,
            Collection<AssignmentStatus> statuses
    );

    List<Assignment> findByResponder_User_IdOrderByAssignedAtDesc(
            Long userId
    );

    Optional<Assignment> findByIdAndResponder_User_Id(
            Long id,
            Long userId
    );
}
