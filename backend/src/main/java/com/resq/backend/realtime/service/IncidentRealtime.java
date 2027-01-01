package com.resq.backend.realtime.service;

import com.resq.backend.user.repository.UserRepository;
import com.resq.backend.user.entity.Role;
import com.resq.backend.user.entity.AccountStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import java.util.HashSet;
import java.util.Arrays;

@Service
public class IncidentRealtime {
    private final UserRepository users;
    private final RealtimePublisher publisher;
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(IncidentRealtime.class);

    public IncidentRealtime(UserRepository users, RealtimePublisher publisher) {
        this.users = users;
        this.publisher = publisher;
    }

    public void changed(Long... affectedUsers) {
        var recipients = new HashSet<>(users.findActiveIds(Role.ADMIN, AccountStatus.ACTIVE));
        recipients.addAll(Arrays.asList(affectedUsers));
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override public void afterCommit() {
                for (Long id : recipients) {
                    try { publisher.notifyUser(id, "INCIDENT_CHANGED"); }
                    catch (RuntimeException ex) { log.warn("Realtime notification failed", ex); }
                }
            }
        });
    }
}
