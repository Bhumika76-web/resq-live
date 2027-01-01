package com.resq.backend.auth.repository;

import com.resq.backend.auth.entity.RefreshSession;
import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface RefreshSessionRepository
    extends JpaRepository<RefreshSession, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        select s from RefreshSession s
        where s.tokenHash = :hash
        """)
    Optional<RefreshSession> findForUpdate(
        @Param("hash") String hash
    );
}