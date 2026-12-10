package com.javaEng.javaEng.controller;

import com.javaEng.javaEng.model.Account;
import com.javaEng.javaEng.model.Customer;
import com.javaEng.javaEng.repository.AccountRepository;
import com.javaEng.javaEng.repository.CustomerRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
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
    @PreAuthorize("hasRole('ADMIN')")
    public List<Account> getAllAccounts() {
        return accountRepository.findAll();
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    public String createAccount(Authentication authentication) {

        Customer customer = customerRepository
                .findByContact(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Customer not found"));

        accountRepository.createAccount(customer.getCustomerId());

        return "Account created successfully";
    }

    @GetMapping("/{accountId}")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN')")
    public Account getAccountById(
            @PathVariable Long accountId,
            Authentication authentication) {

        Customer customer = customerRepository
                .findByContact(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Customer not found"));

        return accountRepository.findByIdAndCustomerId(
                accountId, customer.getCustomerId()
        ).orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Account not found"));
    }

    @PatchMapping("/{accountId}/status")
    @PreAuthorize("hasRole('ADMIN')")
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

@GetMapping("/my")
@PreAuthorize("hasRole('CUSTOMER')")
public List<Account> getMyAccounts(Authentication authentication) {

    Customer customer = customerRepository
            .findByContact(authentication.getName())
            .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Customer not found"));

    return accountRepository.findAllByCustomerId(
            customer.getCustomerId()
    );
}

}