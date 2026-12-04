# Banking Transaction Processing System

A concurrent banking transaction processing system built using Java, Spring Boot, MySQL and React. This project simulates high-volume banking transactions while maintaining account balance integrity, transaction consistency and auditability under concurrent execution.

## Features

- Deposit, withdrawal and fund transfer operations
- Transaction management using Spring `@Transactional`
- Pessimistic locking using `SELECT FOR UPDATE`
- Deadlock prevention through ordered account locking
- Idempotency using unique transaction IDs
- Validation of accounts, transaction amounts and account status
- Rollback handling for failed transactions
- Transaction audit logging
- Concurrent transaction processing using a bounded ExecutorService
- JUnit 5 concurrency and rollback testing
- Simulation of 50,000 transactions
- Worker-based performance benchmarking
- React dashboard with performance metrics, benchmark comparison and throughput visualization

## Tech Stack

**Backend:** Java, Spring Boot, JDBC, Maven

**Database:** MySQL

**Frontend:** React, Vite, Recharts

**Testing:** JUnit 5

## Performance Benchmark

A 50,000-transaction simulation was conducted with different worker configurations.

| Workers | Execution Time (ms) | Throughput (transactions/sec) |
|---|---:|---:|
| 1 | 555,409 | 90.02 |
| 5 | 265,716 | 188.17 |
| 10 | 237,699 | 210.35 |
| 20 | 215,462 | 232.06 |

*These are recorded benchmark results from one test run and may vary depending on system resources and database conditions.*

## Transaction Integrity Verification

After the 50,000-transaction simulation:

- 50,000 audit records were recorded.
- 50,000 unique transaction IDs were verified.
- 50,000 transactions were successful in the recorded run.
- Account balances were reconciled against the expected balances for the tested accounts.

## Project Structure

```text
javaEng/
├── backend/
│   ├── src/
│   └── pom.xml
├── frontend/
│   ├── src/
│   └── package.json
└── README.md
```

## Running the Project

### Backend

1. Configure MySQL and the database connection in the backend configuration.
2. Navigate to the backend directory.
3. Run:

```bash
./mvnw spring-boot:run
```

On Windows:

```bash
mvnw.cmd spring-boot:run
```

### Frontend

1. Navigate to the frontend directory.
2. Install dependencies:

```bash
npm install
```

3. Start the development server:

```bash
npm run dev
```
## Dashboard Preview

### Simulation Dashboard
![Dashboard](docs/screenshots/dashboard.png)

### Benchmark Comparison
![Benchmark](docs/screenshots/benchmark.png)

### Throughput Chart
![Throughput](docs/screenshots/throughput.png)



## Purpose

The goal of this project is to explore concurrent transaction processing, database locking, transaction isolation, rollback mechanisms, idempotency, performance benchmarking and balance integrity in a simulated banking environment.


## Database Indexing Strategy and Justification

Indexes were added to improve query performance and reduce unnecessary table scans.

| Table | Index | Columns | Purpose |
|---|---|---|---|
| customer | PRIMARY | customer_id | Fast customer lookup |
| customer | UNIQUE | contact | Prevent duplicate customer contact details |
| account | PRIMARY | account_id | Fast account lookup |
| account | idx_account_customer | customer_id | Speed up customer-to-account joins |
| transaction_record | PRIMARY | transaction_id | Ensure unique transaction IDs and fast lookup |
| transaction_record | idx_transaction_source | source_account | Improve source-account transaction lookups |
| transaction_record | idx_transaction_destination | destination_account | Improve destination-account transaction lookups |
| transaction_record | idx_transaction_status | status | Filter transactions by status |
| transaction_record | idx_transaction_created | created_at | Support date-based filtering and sorting |
| transaction_record | idx_transaction_created_type | created_at, type | Support date and transaction-type reporting |
| transaction_record | idx_transaction_source_created | source_account, created_at | Support account-specific transaction history queries |
| transaction_record | idx_transaction_destination_created | destination_account, created_at | Support destination-account history queries |
| transaction_record | idx_transaction_status_created_type | status, created_at, type | Tested for successful daily transaction reporting |
| transaction_audit | PRIMARY | audit_id | Unique audit record identification |
| transaction_audit | idx_audit_transaction | transaction_id | Retrieve audit records for a transaction |

### Index Performance Observations

- Source and destination account indexes support transaction lookups and account-volume reports.
- The status index helps filter successful and failed transactions.
- Composite account/date indexes were added to support account-specific date queries.
- The status/date/type composite index was tested against the daily transaction summary query but did not improve its execution time.
- Indexes improve read performance but introduce additional storage requirements and write overhead.

Indexes were evaluated using MySQL EXPLAIN and EXPLAIN ANALYZE.



## Database Schema and Constraints

The database uses a normalized relational schema consisting of five tables:

- `customer`: Stores customer information.
- `account`: Stores customer account details and balances.
- `transaction_record`: Stores deposit, withdrawal and transfer records.
- `transaction_audit`: Stores transaction execution and audit information.
- `failed_transaction`: Stores details of failed transactions.

### Integrity Constraints

- Primary keys uniquely identify records in each table.
- Foreign keys maintain relationships between customers, accounts, transactions and audit records.
- UNIQUE constraint on customer contact prevents duplicate contact details.
- CHECK constraints validate positive transaction amounts, non-negative account balances, valid account statuses, transaction types and transaction statuses.
- NOT NULL constraints protect mandatory fields.

These constraints enforce data integrity at the database level, in addition to application-level validation.


## SQL Query Analysis (EXPLAIN ANALYZE)

Query execution plans were analyzed using MySQL EXPLAIN and EXPLAIN ANALYZE to understand index usage, table scans, aggregation and sorting overhead.

## SQL Reporting Queries

The system implements five SQL reports to analyze transaction activity, account usage and transaction failures.

### 1. Top 10 Accounts by Transaction Volume

Counts transactions in which an account appears as either the source or destination account.

```sql
SELECT
    a.account_id,
    c.name AS customer_name,
    COALESCE(s.source_count, 0) +
    COALESCE(d.destination_count, 0) AS transaction_count
FROM account a
JOIN customer c
    ON a.customer_id = c.customer_id
LEFT JOIN (
    SELECT source_account, COUNT(*) AS source_count
    FROM transaction_record
    WHERE source_account IS NOT NULL
    GROUP BY source_account
) s ON a.account_id = s.source_account
LEFT JOIN (
    SELECT destination_account, COUNT(*) AS destination_count
    FROM transaction_record
    WHERE destination_account IS NOT NULL
    GROUP BY destination_account
) d ON a.account_id = d.destination_account
ORDER BY transaction_count DESC
LIMIT 10;
```

### 2. Failed Transactions Grouped by Reason

Groups failed transactions by error category and reason.

```sql
SELECT
    error_category,
    reason,
    COUNT(*) AS failure_count
FROM failed_transaction
GROUP BY error_category, reason
ORDER BY failure_count DESC;
```

### 3. Daily Transaction Amount by Type

Calculates the number and total monetary value of successful transactions for each date and transaction type.

```sql
SELECT
    DATE(created_at) AS transaction_date,
    type,
    COUNT(*) AS transaction_count,
    SUM(amount) AS total_amount
FROM transaction_record
WHERE status = 'SUCCESS'
GROUP BY DATE(created_at), type
ORDER BY transaction_date DESC, type;
```

### 4. Accounts with More Than N Transactions

Uses a parameterized threshold to find accounts with transaction counts above a specified value.

```sql
SELECT
    a.account_id,
    c.name AS customer_name,
    COALESCE(s.source_count, 0) +
    COALESCE(d.destination_count, 0) AS transaction_count
FROM account a
JOIN customer c
    ON a.customer_id = c.customer_id
LEFT JOIN (
    SELECT source_account, COUNT(*) AS source_count
    FROM transaction_record
    WHERE source_account IS NOT NULL
    GROUP BY source_account
) s ON a.account_id = s.source_account
LEFT JOIN (
    SELECT destination_account, COUNT(*) AS destination_count
    FROM transaction_record
    WHERE destination_account IS NOT NULL
    GROUP BY destination_account
) d ON a.account_id = d.destination_account
WHERE COALESCE(s.source_count, 0) +
      COALESCE(d.destination_count, 0) > ?
ORDER BY transaction_count DESC;
```

### 5. Complete Transaction History for a Customer

Retrieves transactions associated with all accounts belonging to a customer, including both outgoing and incoming transactions.

```sql
SELECT
    c.customer_id,
    c.name AS customer_name,
    a.account_id,
    t.transaction_id,
    t.type,
    t.amount,
    t.status,
    t.created_at,
    t.completed_at
FROM customer c
JOIN account a
    ON c.customer_id = a.customer_id
JOIN transaction_record t
    ON a.account_id = t.source_account
WHERE c.customer_id = ?

UNION ALL

SELECT
    c.customer_id,
    c.name AS customer_name,
    a.account_id,
    t.transaction_id,
    t.type,
    t.amount,
    t.status,
    t.created_at,
    t.completed_at
FROM customer c
JOIN account a
    ON c.customer_id = a.customer_id
JOIN transaction_record t
    ON a.account_id = t.destination_account
WHERE c.customer_id = ?

ORDER BY created_at DESC;
```

The customer ID and transaction-count threshold are supplied as parameters through `JdbcTemplate`, rather than being concatenated into SQL strings.

## Testing and Validation

The application includes automated tests using JUnit 5 to validate transaction correctness, concurrency handling, idempotency and rollback behavior.

### 1. Concurrent Transfer Test
- Tests simultaneous fund transfers between accounts.
- Verifies that concurrent operations do not cause incorrect account balances.
- Validates successful completion of concurrent transfers.

### 2. Idempotency Test
- Verifies that duplicate transaction IDs are handled safely.
- Ensures the same transaction is not processed multiple times.
- Prevents duplicate balance updates.

### 3. Transaction Concurrency Test
- Tests multiple simultaneous withdrawal requests against the same account.
- Verifies that account locking prevents lost updates.
- Ensures withdrawals cannot cause a negative balance.
- Confirms that insufficient-balance transactions are rejected.

### 4. Transaction Rollback Test
- Validates database rollback when a transaction fails.
- Ensures partially completed operations do not leave inconsistent account balances.
- Confirms that the account balance remains unchanged after rollback.

### Test Execution

Run the automated test suite using Maven:

```bash
./mvnw test
```

On Windows Command Prompt:

```bash
mvnw.cmd test
```

All tests are designed to verify transaction integrity and reliable behavior under concurrent execution.

### 1. Top 10 Accounts by Transaction Volume

**Initial observation:**
- The original OR-based join caused a full scan of the transaction table.
- MySQL examined approximately 343,145 rows.
- The execution plan showed range checking for each account.

**Optimization:**
- Replaced the OR-based join with separate source-account and destination-account aggregations.
- Used LEFT JOIN to combine the aggregated results.

**Measured execution time:** Approximately 192 ms.

### 2. Accounts with More Than N Transactions

**Initial observation:**
- The OR-based join caused a full transaction table scan.
- The execution plan showed approximately 343,145 rows being examined.

**Optimization:**
- Aggregated source-account and destination-account transaction counts separately.
- Combined the counts using COALESCE.
- Applied the threshold using WHERE.

**Measured execution time:** Approximately 196 ms.

### 3. Customer Transaction History

**Initial observation:**
- The OR-based join caused a full scan of the transaction table.
- MySQL estimated approximately 343,145 rows.

**Optimization:**
- Replaced the OR-based join with two queries combined using UNION ALL.
- Applied the customer filter separately in both branches.

**Measured execution time:** Approximately 1.157 seconds.

### 4. Daily Transaction Amount by Type

**Initial observation:**
- MySQL used the transaction status index.
- Approximately 171,572 rows were estimated.
- The query required a temporary table for aggregation and additional sorting.

**Optimization experiments:**
- Tested alternative grouping and ordering expressions.
- Added and tested a composite index on (status, created_at, type).

**Measured execution times:**
- Original query: approximately 5.015 seconds.
- Alternative ordering: approximately 3.112 seconds.
- After composite index: approximately 3.399 seconds.

The composite index did not improve performance. MySQL continued using the existing status index with temporary-table aggregation and sorting.

### Conclusion

EXPLAIN ANALYZE helped identify expensive joins, full table scans, temporary-table aggregation and sorting operations. Rewriting account-volume reports using separate aggregations significantly reduced execution time.

Execution times are specific to the test environment and dataset.





## Entity Relationship Diagram

```mermaid
erDiagram
    CUSTOMER ||--o{ ACCOUNT : owns

    ACCOUNT ||--o{ TRANSACTION_RECORD : "source account"
    ACCOUNT ||--o{ TRANSACTION_RECORD : "destination account"

    TRANSACTION_RECORD ||--o{ TRANSACTION_AUDIT : generates
    TRANSACTION_RECORD ||--o| FAILED_TRANSACTION : records

    CUSTOMER {
        BIGINT customer_id PK
        VARCHAR name
        VARCHAR contact
        VARCHAR password
        VARCHAR role
        BOOLEAN enabled
        TIMESTAMP created_at
    }

    ACCOUNT {
        BIGINT account_id PK
        BIGINT customer_id FK
        DECIMAL balance
        VARCHAR status
    }

    TRANSACTION_RECORD {
        VARCHAR transaction_id PK
        VARCHAR type
        DECIMAL amount
        VARCHAR status
        BIGINT source_account FK
        BIGINT destination_account FK
        TIMESTAMP created_at
        TIMESTAMP completed_at
    }

    TRANSACTION_AUDIT {
        BIGINT audit_id PK
        VARCHAR transaction_id FK
        TIMESTAMP event_timestamp
        VARCHAR thread_name
        BIGINT duration_ms
        VARCHAR operation
        VARCHAR result
        TEXT details
    }

    FAILED_TRANSACTION {
        VARCHAR transaction_id PK, FK
        VARCHAR error_category
        TEXT reason
        TIMESTAMP failed_at
    }
```

## System Architecture Diagram

```mermaid
flowchart TB
    U["User / Admin"]

    subgraph FRONTEND["Frontend Layer"]
        REACT["React.js + Vite"]
        UI["Dashboard / Login / Transactions"]
    end

    subgraph BACKEND["Backend Layer - Spring Boot"]
        SECURITY["Spring Security"]
        CONTROLLER["REST Controllers"]
        SERVICE["Transaction Service"]
        VALIDATION["Business Validation"]
        REPOSITORY["JdbcTemplate Repositories"]
        EXCEPTION["Exception Handling"]
    end

    subgraph PROCESSING["Transaction Processing Layer"]
        SIMULATOR["Transaction Simulator"]
        EXECUTOR["Bounded ExecutorService"]
        LOCKING["Concurrency Control"]
        IDEMPOTENCY["Idempotency Check"]
        AUDIT["Audit Logging"]
    end

    subgraph DATABASE["Database Layer - MySQL"]
        CUSTOMER[("Customer")]
        ACCOUNT[("Account")]
        TRANSACTION[("Transaction Record")]
        AUDITTABLE[("Transaction Audit")]
        FAILED[("Failed Transaction")]
    end

    U --> REACT
    REACT --> UI
    UI --> SECURITY
    SECURITY --> CONTROLLER
    CONTROLLER --> SERVICE

    SERVICE --> VALIDATION
    VALIDATION --> REPOSITORY
    REPOSITORY --> ACCOUNT
    REPOSITORY --> TRANSACTION
    REPOSITORY --> CUSTOMER

    SERVICE --> IDEMPOTENCY
    SERVICE --> LOCKING
    SERVICE --> AUDIT

    SIMULATOR --> EXECUTOR
    EXECUTOR --> SERVICE

    SERVICE --> EXCEPTION
    AUDIT --> AUDITTABLE
    EXCEPTION --> FAILED

    REPOSITORY --> AUDITTABLE
    REPOSITORY --> FAILED
```
