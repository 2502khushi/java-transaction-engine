
package com.javaEng.javaEng.repository;

import com.javaEng.javaEng.model.Customer;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public class CustomerRepository {

    private final JdbcTemplate jdbcTemplate;

    public CustomerRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public Optional<Customer> findById(Long customerId) {

        String sql = "SELECT * FROM customer WHERE customer_id = ?";

        return jdbcTemplate.query(
                sql,
                (rs, rowNum) -> {
                    Customer customer = new Customer();

                    customer.setCustomerId(rs.getLong("customer_id"));
                    customer.setName(rs.getString("name"));
                    customer.setContact(rs.getString("contact"));
                    customer.setRole(rs.getString("role"));
                    customer.setEnabled(rs.getBoolean("enabled"));

                    return customer;
                },
                customerId
        ).stream().findFirst();
    }

    // Find customer during login
    public Optional<Customer> findByContact(String contact) {

        String sql = "SELECT * FROM customer WHERE contact = ?";

        return jdbcTemplate.query(
                sql,
                (rs, rowNum) -> {
                    Customer customer = new Customer();

                    customer.setCustomerId(rs.getLong("customer_id"));
                    customer.setName(rs.getString("name"));
                    customer.setContact(rs.getString("contact"));
                    customer.setPassword(rs.getString("password"));
                    customer.setRole(rs.getString("role"));
                    customer.setEnabled(rs.getBoolean("enabled"));

                    return customer;
                },
                contact
        ).stream().findFirst();
    }

    // Register a new customer
    public int registerCustomer(String name, String contact,
                                String encodedPassword) {

        String sql = """
                INSERT INTO customer
                (name, contact, password, role, enabled)
                VALUES (?, ?, ?, 'CUSTOMER', TRUE)
                """;

        return jdbcTemplate.update(
                sql, name, contact, encodedPassword
        );
    }

    // Existing method retained temporarily
    public int createCustomer(String name, String contact) {

        String sql = """
                INSERT INTO customer (name, contact)
                VALUES (?, ?)
                """;

        return jdbcTemplate.update(sql, name, contact);
    }
    public void createAdmin(String name, String contact, String encodedPassword) {

    String sql = """
            INSERT INTO customer (name, contact, password, role, enabled)
            VALUES (?, ?, ?, 'ADMIN', TRUE)
            """;

    jdbcTemplate.update(sql, name, contact, encodedPassword);
}
public java.util.List<Customer> findAllCustomers() {

    String sql = """
            SELECT customer_id, name, contact, role, enabled
            FROM customer
            WHERE role = 'CUSTOMER'
            ORDER BY customer_id DESC
            """;

    return jdbcTemplate.query(sql, (rs, rowNum) -> {
        Customer customer = new Customer();

        customer.setCustomerId(rs.getLong("customer_id"));
        customer.setName(rs.getString("name"));
        customer.setContact(rs.getString("contact"));
        customer.setRole(rs.getString("role"));
        customer.setEnabled(rs.getBoolean("enabled"));

        return customer;
    });
}
}
