
package com.javaEng.javaEng.controller;

import com.javaEng.javaEng.model.Transaction;
import com.javaEng.javaEng.repository.TransactionRepository;
import com.javaEng.javaEng.service.TransactionService;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/transactions")
@CrossOrigin(origins = "http://localhost:5173")
public class TransactionController {

    private final TransactionService transactionService;
    private final TransactionRepository transactionRepository;

    public TransactionController(
            TransactionService transactionService,
            TransactionRepository transactionRepository) {

        this.transactionService = transactionService;
        this.transactionRepository = transactionRepository;
    }

    @GetMapping
    public List<Transaction> getAllTransactions() {
        return transactionRepository.findAll();
    }

    @PostMapping("/deposit")
    public void deposit(
            @RequestParam String transactionId,
            @RequestParam Long accountId,
            @RequestParam BigDecimal amount) {

        transactionService.deposit(transactionId, accountId, amount);
    }

    @PostMapping("/withdraw")
    public void withdraw(
            @RequestParam String transactionId,
            @RequestParam Long accountId,
            @RequestParam BigDecimal amount) {

        transactionService.withdraw(transactionId, accountId, amount);
    }

    @PostMapping("/transfer")
    public void transfer(
            @RequestParam String transactionId,
            @RequestParam Long sourceAccountId,
            @RequestParam Long destinationAccountId,
            @RequestParam BigDecimal amount) {

        transactionService.transfer(
                transactionId,
                sourceAccountId,
                destinationAccountId,
                amount
        );
    }
}
