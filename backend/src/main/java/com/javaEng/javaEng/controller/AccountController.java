
package com.javaEng.javaEng.controller;

import com.javaEng.javaEng.model.Account;
import com.javaEng.javaEng.repository.AccountRepository;
import com.javaEng.javaEng.repository.CustomerRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/accounts")
@CrossOrigin(origins = "http://localhost:5173")
public class AccountController {

    private final AccountRepository accountRepository;
    private final CustomerRepository customerRepository;

    public AccountController(
            AccountRepository accountRepository,
            CustomerRepository customerRepository) {
        this.accountRepository = accountRepository;
        this.customerRepository = customerRepository;
    }

    @GetMapping
    public List<Account> getAllAccounts() {
        return accountRepository.findAll();
    }

    @PostMapping
    public String createAccount(@RequestParam Long customerId) {

        if (customerId == null || customerId <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid customer ID");
        }

        if (customerRepository.findById(customerId).isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Customer not found");
        }

        accountRepository.createAccount(customerId);

        return "Account created successfully";
    }

    @GetMapping("/{accountId}")
    public Account getAccountById(@PathVariable Long accountId) {

        return accountRepository.findById(accountId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Account not found"));
    }

    @PatchMapping("/{accountId}/status")
    public String updateAccountStatus(
            @PathVariable Long accountId,
            @RequestParam String status) {

        if (!List.of("ACTIVE", "BLOCKED", "CLOSED")
                .contains(status.toUpperCase())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid account status");
        }

        if (accountRepository.findById(accountId).isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Account not found");
        }

        accountRepository.updateAccountStatus(
                accountId, status.toUpperCase());

        return "Account status updated successfully";
    }
}
