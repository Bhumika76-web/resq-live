CREATE TABLE responder_profiles (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    availability VARCHAR(20) NOT NULL DEFAULT 'OFF_DUTY',
    latitude DECIMAL(9,6),
    longitude DECIMAL(9,6),
    max_active_assignments INT NOT NULL DEFAULT 3,
    readiness_score INT NOT NULL DEFAULT 100,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    version BIGINT NOT NULL DEFAULT 0,

    PRIMARY KEY (id),
    UNIQUE KEY uk_responder_user (user_id),

    CONSTRAINT fk_responder_user
        FOREIGN KEY (user_id) REFERENCES users(id),

    CONSTRAINT chk_responder_availability
        CHECK (availability IN ('AVAILABLE', 'BUSY', 'OFF_DUTY')),

    CONSTRAINT chk_responder_capacity
        CHECK (max_active_assignments BETWEEN 1 AND 10),

    CONSTRAINT chk_responder_readiness
        CHECK (readiness_score BETWEEN 0 AND 100),

    CONSTRAINT chk_responder_coordinates
        CHECK (
            (latitude IS NULL AND longitude IS NULL)
            OR
            (latitude IS NOT NULL AND longitude IS NOT NULL
             AND latitude BETWEEN -90 AND 90
             AND longitude BETWEEN -180 AND 180)
        ),

    INDEX idx_responder_availability (availability)
);

CREATE TABLE responder_specializations (
    responder_id BIGINT NOT NULL,
    category VARCHAR(30) NOT NULL,

    PRIMARY KEY (responder_id, category),

    CONSTRAINT fk_specialization_responder
        FOREIGN KEY (responder_id)
        REFERENCES responder_profiles(id),

    CONSTRAINT chk_specialization_category
        CHECK (category IN (
            'FLOOD', 'EARTHQUAKE', 'FIRE',
            'CYCLONE', 'LANDSLIDE', 'TSUNAMI',
            'TORNADO', 'MEDICAL_EMERGENCY',
            'ACCIDENT', 'OTHER'
        ))
);

CREATE TABLE assignments (
    id BIGINT NOT NULL AUTO_INCREMENT,
    incident_id BIGINT NOT NULL,
    responder_id BIGINT NOT NULL,
    assigned_by BIGINT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ASSIGNED',
    matching_score DECIMAL(5,2) NOT NULL,
    distance_km DECIMAL(10,3) NOT NULL,
    assigned_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    started_at DATETIME(6),
    completed_at DATETIME(6),
    resolution_notes VARCHAR(2000),
    version BIGINT NOT NULL DEFAULT 0,

    PRIMARY KEY (id),
    UNIQUE KEY uk_assignment_incident (incident_id),

    CONSTRAINT fk_assignment_incident
        FOREIGN KEY (incident_id) REFERENCES incidents(id),

    CONSTRAINT fk_assignment_responder
        FOREIGN KEY (responder_id) REFERENCES responder_profiles(id),

    CONSTRAINT fk_assignment_admin
        FOREIGN KEY (assigned_by) REFERENCES users(id),

    CONSTRAINT chk_assignment_status
        CHECK (status IN ('ASSIGNED', 'IN_PROGRESS', 'COMPLETED')),

    CONSTRAINT chk_assignment_score
        CHECK (matching_score BETWEEN 0 AND 100),

    CONSTRAINT chk_assignment_distance
        CHECK (distance_km >= 0),

    INDEX idx_assignment_workload (responder_id, status),
    INDEX idx_assignment_status (status)
);
