CREATE TABLE incident_updates (
    id BIGINT NOT NULL AUTO_INCREMENT,
    incident_id BIGINT NOT NULL,
    updated_by BIGINT NOT NULL,
    previous_status VARCHAR(30),
    new_status VARCHAR(30) NOT NULL,
    message VARCHAR(1000) NOT NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),

    PRIMARY KEY (id),

    CONSTRAINT fk_incident_updates_incident
        FOREIGN KEY (incident_id) REFERENCES incidents(id),

    CONSTRAINT fk_incident_updates_user
        FOREIGN KEY (updated_by) REFERENCES users(id),

    CONSTRAINT chk_incident_updates_previous_status CHECK (
        previous_status IS NULL OR previous_status IN (
            'REPORTED',
            'VERIFIED',
            'ASSIGNED',
            'IN_PROGRESS',
            'RESOLVED',
            'CLOSED',
            'REJECTED'
        )
    ),

    CONSTRAINT chk_incident_updates_new_status CHECK (
        new_status IN (
            'REPORTED',
            'VERIFIED',
            'ASSIGNED',
            'IN_PROGRESS',
            'RESOLVED',
            'CLOSED',
            'REJECTED'
        )
    ),

    INDEX idx_incident_updates_history
        (incident_id, created_at, id),

    INDEX idx_incident_updates_user (updated_by)

) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;
