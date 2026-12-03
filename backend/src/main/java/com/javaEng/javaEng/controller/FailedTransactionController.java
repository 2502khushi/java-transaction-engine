package com.javaEng.javaEng.controller;

import com.javaEng.javaEng.repository.FailedTransactionRepository;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/failed-transactions")
@CrossOrigin(origins = "http://localhost:5173")
public class FailedTransactionController {

    private final FailedTransactionRepository failedTransactionRepository;

    public FailedTransactionController(
            FailedTransactionRepository failedTransactionRepository) {
        this.failedTransactionRepository = failedTransactionRepository;
    }
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public List<Map<String, Object>> getAllFailedTransactions() {
        return failedTransactionRepository.findAll();
    }
}