
package com.javaEng.javaEng.controller;

import com.javaEng.javaEng.repository.ReportsRepository;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reports")
public class ReportsController {

    private final ReportsRepository reportsRepository;

    public ReportsController(ReportsRepository reportsRepository) {
        this.reportsRepository = reportsRepository;
    }

    // Report 1: Top 10 accounts
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/top-accounts")
    public List<Map<String, Object>> getTopAccounts() {
        return reportsRepository.getTopAccounts();
    }

    // Report 2: Failures grouped by reason
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/failures-by-reason")
    public List<Map<String, Object>> getFailuresByReason() {
        return reportsRepository.getFailuresByReason();
    }

    // Report 3: Daily transaction summary
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/daily-summary")
    public List<Map<String, Object>> getDailyTransactionSummary() {
        return reportsRepository.getDailyTransactionSummary();
    }

    // Report 4: Accounts exceeding transaction threshold
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/accounts-above-threshold")
    public List<Map<String, Object>> getAccountsAboveThreshold(
            @RequestParam(defaultValue = "100") int threshold) {

        if (threshold < 0) {
            throw new IllegalArgumentException("Threshold cannot be negative");
        }

        return reportsRepository.getAccountsAboveTransactionCount(threshold);
    }

    // Report 5: Customer transaction history
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/customer-history/{customerId}")
    public List<Map<String, Object>> getCustomerHistory(
            @PathVariable Long customerId) {

        if (customerId <= 0) {
            throw new IllegalArgumentException("Customer ID must be positive");
        }

        return reportsRepository.getCustomerTransactionHistory(customerId);
    }
}
