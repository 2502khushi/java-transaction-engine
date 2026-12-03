package com.javaEng.javaEng.service;

import com.javaEng.javaEng.dto.RegisterRequest;
import com.javaEng.javaEng.repository.CustomerRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(CustomerRepository customerRepository,
                       PasswordEncoder passwordEncoder) {
        this.customerRepository = customerRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public String register(RegisterRequest request) {

        if (request.getName() == null || request.getName().isBlank()) {
            throw new IllegalArgumentException("Name cannot be empty");
        }

        if (request.getContact() == null || request.getContact().isBlank()) {
            throw new IllegalArgumentException("Contact cannot be empty");
        }

        if (request.getPassword() == null || request.getPassword().length() < 8) {
            throw new IllegalArgumentException(
                    "Password must contain at least 8 characters");
        }

        String contact = request.getContact().trim();

        if (customerRepository.findByContact(contact).isPresent()) {
            throw new IllegalArgumentException("Contact already registered");
        }

        String encodedPassword =
                passwordEncoder.encode(request.getPassword());

        customerRepository.registerCustomer(
                request.getName().trim(),
                contact,
                encodedPassword
        );

        return "Customer registered successfully";
    }
}