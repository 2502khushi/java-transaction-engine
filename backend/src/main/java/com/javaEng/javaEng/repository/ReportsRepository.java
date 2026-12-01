
package com.javaEng.javaEng.repository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

@Repository
public class ReportsRepository {

    private final JdbcTemplate jdbcTemplate;

    public ReportsRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    // Report 1: Top 10 accounts by transaction volume
    public List<Map<String, Object>> getTopAccounts() {

        String sql = """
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
        ) s
            ON a.account_id = s.source_account
        LEFT JOIN (
            SELECT destination_account, COUNT(*) AS destination_count
            FROM transaction_record
            WHERE destination_account IS NOT NULL
            GROUP BY destination_account
        ) d
            ON a.account_id = d.destination_account
        ORDER BY transaction_count DESC
        LIMIT 10
        """;
        return jdbcTemplate.queryForList(sql);
    }

    // Report 2: Failed transactions grouped by reason
    public List<Map<String, Object>> getFailuresByReason() {

        String sql = """
                SELECT
                    error_category,
                    reason,
                    COUNT(*) AS failure_count
                FROM failed_transaction
                GROUP BY error_category, reason
                ORDER BY failure_count DESC
                """;

        return jdbcTemplate.queryForList(sql);
    }

    // Report 3: Daily transaction amount by type
    public List<Map<String, Object>> getDailyTransactionSummary() {

        String sql = """
                SELECT
                    DATE(created_at) AS transaction_date,
                    type,
                    COUNT(*) AS transaction_count,
                    SUM(amount) AS total_amount
                FROM transaction_record
                WHERE status = 'SUCCESS'
                GROUP BY DATE(created_at), type
                ORDER BY transaction_date DESC, type
                """;

        return jdbcTemplate.queryForList(sql);
    }

    // Report 4: Accounts with more than N transactions
    public List<Map<String, Object>> getAccountsAboveTransactionCount(int threshold) {

        
        String sql = """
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
        ) s
            ON a.account_id = s.source_account
        LEFT JOIN (
            SELECT destination_account, COUNT(*) AS destination_count
            FROM transaction_record
            WHERE destination_account IS NOT NULL
            GROUP BY destination_account
        ) d
            ON a.account_id = d.destination_account
        WHERE COALESCE(s.source_count, 0) +
              COALESCE(d.destination_count, 0) > ?
        ORDER BY transaction_count DESC
        """;
                

        return jdbcTemplate.queryForList(sql, threshold);
        
    }

    // Report 5: Customer transaction history
    public List<Map<String, Object>> getCustomerTransactionHistory(Long customerId) {

    String sql = """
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

        ORDER BY created_at DESC
        """;

    return jdbcTemplate.queryForList(sql, customerId, customerId);
}
}
