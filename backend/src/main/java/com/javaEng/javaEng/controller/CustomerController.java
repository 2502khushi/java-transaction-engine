package com.javaEng.javaEng.controller;

import com.javaEng.javaEng.repository.CustomerRepository;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/customers")
public class CustomerController {

    private final CustomerRepository customerRepository;

    public CustomerController(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    @PostMapping
    public String createCustomer(
            @RequestParam String name,
            @RequestParam String contact) {

        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException("Customer name cannot be empty");
        }

        if (contact == null || contact.isBlank()) {
            throw new IllegalArgumentException("Customer contact cannot be empty");
        }

        customerRepository.createCustomer(name.trim(), contact.trim());

        return "Customer created successfully";
    }
}