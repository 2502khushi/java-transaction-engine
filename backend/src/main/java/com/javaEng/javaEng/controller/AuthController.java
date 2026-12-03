package com.javaEng.javaEng.controller;

import com.javaEng.javaEng.dto.LoginRequest;
import com.javaEng.javaEng.dto.RegisterRequest;
import com.javaEng.javaEng.repository.CustomerRepository;
import com.javaEng.javaEng.service.AuthService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final AuthenticationManager authenticationManager;
    private final CustomerRepository customerRepository;

    public AuthController(
            AuthService authService,
            AuthenticationManager authenticationManager,
            CustomerRepository customerRepository) {
        this.authService = authService;
        this.authenticationManager = authenticationManager;
        this.customerRepository = customerRepository;
    }

    @PostMapping("/register")
    public String register(@RequestBody RegisterRequest request) {
        return authService.register(request);
    }

    @PostMapping("/login")
    public Map<String, Object> login(
            @RequestBody LoginRequest request,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse) {

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getContact(),
                        request.getPassword()
                )
        );

        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);

        new HttpSessionSecurityContextRepository()
                .saveContext(context, httpRequest, httpResponse);

        var customer = customerRepository.findByContact(authentication.getName())
                .orElseThrow();

        return Map.of(
                "customerId", customer.getCustomerId(),
                "name", customer.getName(),
                "contact", customer.getContact(),
                "role", customer.getRole()
        );
    }

    @GetMapping("/me")
    public Map<String, Object> currentUser(Authentication authentication) {

        var customer = customerRepository.findByContact(authentication.getName())
                .orElseThrow();

        return Map.of(
                "customerId", customer.getCustomerId(),
                "name", customer.getName(),
                "contact", customer.getContact(),
                "role", customer.getRole()
        );
    }
}
