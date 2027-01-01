package com.resq.backend.user.repository;

import com.resq.backend.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository
        extends JpaRepository<User, Long> {

    Optional<User> findByEmailIgnoreCase(String email);

    @org.springframework.data.jpa.repository.Query("select u.id from User u where u.role = :role and u.accountStatus = :status")
    java.util.List<Long> findActiveIds(com.resq.backend.user.entity.Role role, com.resq.backend.user.entity.AccountStatus status);

    boolean existsByEmailIgnoreCase(String email);
}
