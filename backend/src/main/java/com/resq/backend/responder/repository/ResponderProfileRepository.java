package com.resq.backend.responder.repository;

import com.resq.backend.responder.entity.*;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ResponderProfileRepository
        extends JpaRepository<ResponderProfile, Long> {

    Optional<ResponderProfile> findByUser_Id(Long userId);

    List<ResponderProfile> findByAvailability(
            ResponderAvailability availability
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from ResponderProfile r where r.id = :id")
    Optional<ResponderProfile> findByIdForUpdate(
            @Param("id") Long id
    );
}
