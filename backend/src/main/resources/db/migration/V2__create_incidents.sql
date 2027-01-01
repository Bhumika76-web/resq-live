CREATE TABLE incidents (
    id BIGINT NOT NULL AUTO_INCREMENT,
    reference_code VARCHAR(40) NOT NULL,
    reported_by BIGINT NOT NULL,
    title VARCHAR(150) NOT NULL,
    category VARCHAR(30) NOT NULL,
    description TEXT NOT NULL,
    severity INT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'REPORTED',
    location_address VARCHAR(500) NOT NULL,
    latitude DECIMAL(9,6),
    longitude DECIMAL(9,6),
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
        ON UPDATE CURRENT_TIMESTAMP(6),
    version BIGINT NOT NULL DEFAULT 0,

    PRIMARY KEY (id),

    CONSTRAINT uk_incidents_reference
        UNIQUE (reference_code),

    CONSTRAINT fk_incidents_reported_by
        FOREIGN KEY (reported_by) REFERENCES users(id),

    CONSTRAINT chk_incidents_category CHECK (
        category IN (
            'FLOOD',
            'EARTHQUAKE',
            'FIRE',
            'CYCLONE',
            'LANDSLIDE',
            'TSUNAMI',
            'TORNADO',
            'MEDICAL_EMERGENCY',
            'ACCIDENT',
            'OTHER'
        )
    ),

    CONSTRAINT chk_incidents_severity
        CHECK (severity BETWEEN 1 AND 10),

    CONSTRAINT chk_incidents_status CHECK (
        status IN (
            'REPORTED',
            'VERIFIED',
            'ASSIGNED',
            'IN_PROGRESS',
            'RESOLVED',
            'CLOSED',
            'REJECTED'
        )
    ),

    CONSTRAINT chk_incidents_coordinates CHECK (
        (latitude IS NULL AND longitude IS NULL)
        OR
        (
            latitude IS NOT NULL
            AND longitude IS NOT NULL
            AND latitude BETWEEN -90 AND 90
            AND longitude BETWEEN -180 AND 180
        )
    ),

    INDEX idx_incidents_reporter_created
        (reported_by, created_at),

    INDEX idx_incidents_status_severity
        (status, severity),

    INDEX idx_incidents_category (category),
    INDEX idx_incidents_created_at (created_at)

) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;
