CREATE TABLE customer (
    customer_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    contact VARCHAR(100) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;


CREATE TABLE account (
    account_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    customer_id BIGINT NOT NULL,
    balance DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    status VARCHAR(10) NOT NULL DEFAULT 'ACTIVE',

    CONSTRAINT fk_account_customer
        FOREIGN KEY (customer_id)
        REFERENCES customer(customer_id),

    CONSTRAINT chk_account_balance
        CHECK (balance >= 0),

    CONSTRAINT chk_account_status
        CHECK (status IN ('ACTIVE', 'BLOCKED', 'CLOSED')),

    INDEX idx_account_customer (customer_id)
) ENGINE=InnoDB;


CREATE TABLE transaction_record (
    transaction_id VARCHAR(100) PRIMARY KEY,
    type VARCHAR(15) NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    status VARCHAR(10) NOT NULL DEFAULT 'PENDING',
    source_account BIGINT NULL,
    destination_account BIGINT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,

    CONSTRAINT fk_transaction_source
        FOREIGN KEY (source_account)
        REFERENCES account(account_id),

    CONSTRAINT fk_transaction_destination
        FOREIGN KEY (destination_account)
        REFERENCES account(account_id),

    CONSTRAINT chk_transaction_amount
        CHECK (amount > 0),

    CONSTRAINT chk_transaction_type
        CHECK (type IN ('DEPOSIT', 'WITHDRAWAL', 'TRANSFER')),

    CONSTRAINT chk_transaction_status
        CHECK (status IN ('PENDING', 'SUCCESS', 'FAILED', 'REJECTED')),

    CONSTRAINT chk_transaction_accounts
        CHECK (
            (type = 'DEPOSIT'
                AND source_account IS NULL
                AND destination_account IS NOT NULL)
            OR
            (type = 'WITHDRAWAL'
                AND source_account IS NOT NULL
                AND destination_account IS NULL)
            OR
            (type = 'TRANSFER'
                AND source_account IS NOT NULL
                AND destination_account IS NOT NULL
                AND source_account <> destination_account)
        ),

    INDEX idx_transaction_source (source_account),
    INDEX idx_transaction_destination (destination_account),
    INDEX idx_transaction_status (status),
    INDEX idx_transaction_created (created_at)
) ENGINE=InnoDB;


CREATE TABLE transaction_audit (
    audit_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    transaction_id VARCHAR(100) NOT NULL,
    event_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    thread_name VARCHAR(100),
    duration_ms BIGINT,
    operation VARCHAR(30),
    result VARCHAR(20),
    details VARCHAR(500),

    CONSTRAINT fk_audit_transaction
        FOREIGN KEY (transaction_id)
        REFERENCES transaction_record(transaction_id),

    INDEX idx_audit_transaction (transaction_id)
) ENGINE=InnoDB;


CREATE TABLE failed_transaction (
    transaction_id VARCHAR(100) PRIMARY KEY,
    error_category VARCHAR(100) NOT NULL,
    reason VARCHAR(500) NOT NULL,
    failed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_failed_transaction
        FOREIGN KEY (transaction_id)
        REFERENCES transaction_record(transaction_id)
) ENGINE=InnoDB;