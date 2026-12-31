
CREATE TABLE users (
    id BIGINT NOT NULL AUTO_INCREMENT,

    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(254) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(20),

    role VARCHAR(20) NOT NULL DEFAULT 'CITIZEN',
    account_status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',

    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),

    updated_at DATETIME(6) NOT NULL
        DEFAULT CURRENT_TIMESTAMP(6)
        ON UPDATE CURRENT_TIMESTAMP(6),

    PRIMARY KEY (id),

    CONSTRAINT uk_users_email UNIQUE (email),

    CONSTRAINT chk_users_role
        CHECK (role IN ('CITIZEN', 'RESPONDER', 'ADMIN')),

    CONSTRAINT chk_users_status
        CHECK (account_status IN ('ACTIVE', 'SUSPENDED', 'DISABLED')),

    INDEX idx_users_role (role),
    INDEX idx_users_status (account_status)

) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;
