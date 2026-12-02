
// package com.javaEng.javaEng.repository;

// import org.springframework.jdbc.core.JdbcTemplate;
// import org.springframework.stereotype.Repository;

// @Repository
// public class AuditRepository {

//     private final JdbcTemplate jdbcTemplate;

//     public AuditRepository(JdbcTemplate jdbcTemplate) {
//         this.jdbcTemplate = jdbcTemplate;
//     }

//     public int saveAudit(
//             String transactionId,
//             String threadName,
//             long durationMs,
//             String operation,
//             String result,
//             String details) {

//         String sql = """
//                 INSERT INTO transaction_audit
//                 (transaction_id, thread_name, duration_ms,
//                  operation, result, details)
//                 VALUES (?, ?, ?, ?, ?, ?)
//                 """;

//         return jdbcTemplate.update(
//                 sql,
//                 transactionId,
//                 threadName,
//                 durationMs,
//                 operation,
//                 result,
//                 details
//         );
//     }
//     public java.util.List<java.util.Map<String, Object>> findAll() {

// //     String sql = """
//             SELECT * FROM transaction_audit
//             ORDER BY event_timestamp DESC
//             LIMIT 100
//             """;

//     return jdbcTemplate.queryForList(sql);
//     }
// }

package com.javaEng.javaEng.repository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.PreparedStatementCreator;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.sql.PreparedStatement;
import java.sql.Statement;
import java.util.List;
import java.util.Map;

@Repository
public class AuditRepository {

    private final JdbcTemplate jdbcTemplate;

    private static final Path LOG_FILE =
            Path.of("logs", "transactions.log");

    public AuditRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public int saveAudit(
            String transactionId,
            String threadName,
            long durationMs,
            String operation,
            String result,
            String details) {

        String sql = """
                INSERT INTO transaction_audit
                (transaction_id, thread_name, duration_ms,
                 operation, result, details)
                VALUES (?, ?, ?, ?, ?, ?)
                """;

        KeyHolder keyHolder = new GeneratedKeyHolder();

        int rows = jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    sql, Statement.RETURN_GENERATED_KEYS
            );

            ps.setString(1, transactionId);
            ps.setString(2, threadName);
            ps.setLong(3, durationMs);
            ps.setString(4, operation);
            ps.setString(5, result);
            ps.setString(6, details);

            return ps;
        }, keyHolder);

        if (rows > 0 && keyHolder.getKey() != null) {

            long auditId = keyHolder.getKey().longValue();

            Map<String, Object> audit = jdbcTemplate.queryForMap(
                    "SELECT * FROM transaction_audit WHERE audit_id = ?",
                    auditId
            );

            writeToFile(audit);
        }

        return rows;
    }

    private static synchronized void writeToFile(
            Map<String, Object> audit) {

        try {
            Files.createDirectories(LOG_FILE.getParent());

            boolean writeHeader =
                    !Files.exists(LOG_FILE) ||
                    Files.size(LOG_FILE) == 0;

            StringBuilder content = new StringBuilder();

            if (writeHeader) {
                content.append(
                        "audit_id | transaction_id | event_timestamp | " +
                        "thread_name | duration_ms | operation | result | details\n"
                );
                content.append("--------------------------------------------------------------------------------\n");
            }

            content.append(String.format(
                    "%-9s | %-20s | %-23s | %-25s | %-11s | %-12s | %-9s | %s%n",
                    audit.get("audit_id"),
                    audit.get("transaction_id"),
                    audit.get("event_timestamp"),
                    audit.get("thread_name"),
                    audit.get("duration_ms"),
                    audit.get("operation"),
                    audit.get("result"),
                    audit.get("details")
            ));

            Files.writeString(
                    LOG_FILE,
                    content.toString(),
                    StandardCharsets.UTF_8,
                    StandardOpenOption.CREATE,
                    StandardOpenOption.APPEND
            );

        } catch (IOException ex) {
            System.err.println(
                    "Could not write transaction audit file: " +
                    ex.getMessage()
            );
        }
    }

    public List<Map<String, Object>> findAll() {

        String sql = """
                SELECT * FROM transaction_audit
                ORDER BY event_timestamp DESC
                LIMIT 100
                """;

        return jdbcTemplate.queryForList(sql);
    }
}
