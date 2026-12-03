
package com.javaEng.javaEng.controller;

import com.javaEng.javaEng.model.Transaction;
import com.javaEng.javaEng.repository.TransactionRepository;
import com.javaEng.javaEng.service.TransactionService;
import com.javaEng.javaEng.model.Customer;
import com.javaEng.javaEng.repository.AccountRepository;
import com.javaEng.javaEng.repository.CustomerRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/transactions")
@CrossOrigin(origins = "http://localhost:5173")
public class TransactionController {

    private final TransactionService transactionService;
    private final TransactionRepository transactionRepository;
    private final AccountRepository accountRepository;
private final CustomerRepository customerRepository;

    public TransactionController(
            TransactionService transactionService,
            TransactionRepository transactionRepository,
            AccountRepository accountRepository,
            CustomerRepository customerRepository) {

        this.transactionService = transactionService;
        this.transactionRepository = transactionRepository;
        this.accountRepository = accountRepository;
        this.customerRepository = customerRepository;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    public List<Transaction> getAllTransactions(Authentication authentication) {

        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

        if (isAdmin) {
            return transactionRepository.findAll();
        }

        Customer customer = customerRepository
                .findByContact(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Customer not found"));

        return transactionRepository.findAllByCustomerId(
                customer.getCustomerId());
        }

    @PostMapping("/deposit")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    public void deposit(
            @RequestParam String transactionId,
            @RequestParam Long accountId,
            @RequestParam BigDecimal amount,
            Authentication authentication) {

        verifyAccountOwnership(accountId, authentication);

        transactionService.deposit(transactionId, accountId, amount);
    }

    @PostMapping("/withdraw")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    public void withdraw(
            @RequestParam String transactionId,
            @RequestParam Long accountId,
            @RequestParam BigDecimal amount,
            Authentication authentication) {

        verifyAccountOwnership(accountId, authentication);

        transactionService.withdraw(transactionId, accountId, amount);
    }

    @PostMapping("/transfer")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    public void transfer(
        @RequestParam String transactionId,
        @RequestParam Long sourceAccountId,
        @RequestParam Long destinationAccountId,
        @RequestParam BigDecimal amount,
        Authentication authentication) {

    verifyAccountOwnership(sourceAccountId, authentication);
    // verifyAccountOwnership(destinationAccountId, authentication);

    transactionService.transfer(
            transactionId,
            sourceAccountId,
            destinationAccountId,
            amount
    );
}
    private void verifyAccountOwnership(
        Long accountId, Authentication authentication) {

    boolean isAdmin = authentication.getAuthorities().stream()
            .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

    if (isAdmin) {
        return;
    }

    Customer customer = customerRepository
            .findByContact(authentication.getName())
            .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Customer not found"));

    accountRepository.findByIdAndCustomerId(
            accountId, customer.getCustomerId()
    ).orElseThrow(() -> new ResponseStatusException(
            HttpStatus.NOT_FOUND, "Account not found"));
    }
}
