
package com.javaEng.javaEng.repository;

import com.javaEng.javaEng.model.Transaction;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.Optional;

@Repository
public class TransactionRepository {

    private final JdbcTemplate jdbcTemplate;

    public TransactionRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public Optional<Transaction> findById(String transactionId) {

        String sql = """
                SELECT * FROM transaction_record
                WHERE transaction_id = ?
                """;

        return jdbcTemplate.query(
                sql,
                (rs, rowNum) -> {
                    Transaction transaction = new Transaction();

                    transaction.setTransactionId(
                            rs.getString("transaction_id"));

                    transaction.setType(
                            com.javaEng.javaEng.model.TransactionType.valueOf(
                                    rs.getString("type")));

                    transaction.setAmount(
                            rs.getBigDecimal("amount"));

                    transaction.setStatus(
                            com.javaEng.javaEng.model.TransactionStatus.valueOf(
                                    rs.getString("status")));

                    transaction.setSourceAccount(
                            rs.getObject("source_account", Long.class));

                    transaction.setDestinationAccount(
                            rs.getObject("destination_account", Long.class));

                    return transaction;
                },
                transactionId
        ).stream().findFirst();
    }
    public int savePendingTransaction(
        String transactionId,
        String type,
        BigDecimal amount,
        Long sourceAccount,
        Long destinationAccount) {

    String sql = """
            INSERT INTO transaction_record
            (transaction_id, type, amount, status, source_account, destination_account)
            VALUES (?, ?, ?, 'PENDING', ?, ?)
            """;

    return jdbcTemplate.update(sql, transactionId, type, amount,
            sourceAccount, destinationAccount);
        }
        public int updateTransactionStatus(String transactionId, String status) {

        String sql = """
                UPDATE transaction_record
                SET status = ?, completed_at = CURRENT_TIMESTAMP
                WHERE transaction_id = ?
                """;

        return jdbcTemplate.update(sql, status, transactionId);
        }

public java.util.List<Transaction> findAll() {

    String sql = """
            SELECT * FROM transaction_record
            ORDER BY created_at DESC
            LIMIT 100
            """;

    return jdbcTemplate.query(sql, (rs, rowNum) -> {

        Transaction transaction = new Transaction();

        transaction.setTransactionId(
                rs.getString("transaction_id"));

        transaction.setType(
                com.javaEng.javaEng.model.TransactionType.valueOf(
                        rs.getString("type")));

        transaction.setAmount(
                rs.getBigDecimal("amount"));

        transaction.setStatus(
                com.javaEng.javaEng.model.TransactionStatus.valueOf(
                        rs.getString("status")));

        transaction.setSourceAccount(
                rs.getObject("source_account", Long.class));

        transaction.setDestinationAccount(
                rs.getObject("destination_account", Long.class));

        return transaction;
        });
        }
        public java.util.List<Transaction> findAllByCustomerId(Long customerId) {

    String sql = """
            SELECT DISTINCT t.*
            FROM transaction_record t
            WHERE EXISTS (
                SELECT 1 FROM account a
                WHERE a.account_id = t.source_account
                AND a.customer_id = ?
            )
            OR EXISTS (
                SELECT 1 FROM account a
                WHERE a.account_id = t.destination_account
                AND a.customer_id = ?
            )
            ORDER BY t.created_at DESC
            LIMIT 100
            """;

    return jdbcTemplate.query(sql, (rs, rowNum) -> {

        Transaction transaction = new Transaction();

        transaction.setTransactionId(rs.getString("transaction_id"));
        transaction.setType(
                com.javaEng.javaEng.model.TransactionType.valueOf(
                        rs.getString("type")));
        transaction.setAmount(rs.getBigDecimal("amount"));
        transaction.setStatus(
                com.javaEng.javaEng.model.TransactionStatus.valueOf(
                        rs.getString("status")));
        transaction.setSourceAccount(
                rs.getObject("source_account", Long.class));
        transaction.setDestinationAccount(
                rs.getObject("destination_account", Long.class));

        return transaction;

        }, customerId, customerId);
        }
        public java.util.List<Transaction> findAllPaginated(int limit, int offset) {

    String sql = """
            SELECT * FROM transaction_record
            ORDER BY created_at DESC
            LIMIT ? OFFSET ?
            """;

    return jdbcTemplate.query(sql, (rs, rowNum) -> {
        Transaction transaction = new Transaction();

        transaction.setTransactionId(rs.getString("transaction_id"));
        transaction.setType(
                com.javaEng.javaEng.model.TransactionType.valueOf(rs.getString("type")));
        transaction.setAmount(rs.getBigDecimal("amount"));
        transaction.setStatus(
                com.javaEng.javaEng.model.TransactionStatus.valueOf(rs.getString("status")));
        transaction.setSourceAccount(rs.getObject("source_account", Long.class));
        transaction.setDestinationAccount(rs.getObject("destination_account", Long.class));

        return transaction;
    }, limit, offset);
}

public java.util.List<Transaction> findAllByCustomerIdPaginated(
        Long customerId, int limit, int offset) {

    String sql = """
            SELECT t.*
            FROM transaction_record t
            JOIN (
                SELECT transaction_id
                FROM transaction_record
                WHERE source_account IN (
                    SELECT account_id
                    FROM account
                    WHERE customer_id = ?
                )

                UNION

                SELECT transaction_id
                FROM transaction_record
                WHERE destination_account IN (
                    SELECT account_id
                    FROM account
                    WHERE customer_id = ?
                )
            ) customer_transactions
            ON t.transaction_id = customer_transactions.transaction_id
            ORDER BY t.created_at DESC, t.transaction_id DESC
            LIMIT ? OFFSET ?
            """;

    return jdbcTemplate.query(sql, (rs, rowNum) -> {
        Transaction transaction = new Transaction();

        transaction.setTransactionId(rs.getString("transaction_id"));
        transaction.setType(
                com.javaEng.javaEng.model.TransactionType.valueOf(
                        rs.getString("type")));
        transaction.setAmount(rs.getBigDecimal("amount"));
        transaction.setStatus(
                com.javaEng.javaEng.model.TransactionStatus.valueOf(
                        rs.getString("status")));
        transaction.setSourceAccount(
                rs.getObject("source_account", Long.class));
        transaction.setDestinationAccount(
                rs.getObject("destination_account", Long.class));

        return transaction;
    }, customerId, customerId, limit, offset);
}
public long countAll() {
    String sql = "SELECT COUNT(*) FROM transaction_record";
    return jdbcTemplate.queryForObject(sql, Long.class);
}

public long countByCustomerId(Long customerId) {

    String sql = """
            SELECT COUNT(*)
            FROM (
                SELECT transaction_id
                FROM transaction_record
                WHERE source_account IN (
                    SELECT account_id
                    FROM account
                    WHERE customer_id = ?
                )

                UNION

                SELECT transaction_id
                FROM transaction_record
                WHERE destination_account IN (
                    SELECT account_id
                    FROM account
                    WHERE customer_id = ?
                )
            ) customer_transactions
            """;

    return jdbcTemplate.queryForObject(
            sql, Long.class, customerId, customerId);
}
}
