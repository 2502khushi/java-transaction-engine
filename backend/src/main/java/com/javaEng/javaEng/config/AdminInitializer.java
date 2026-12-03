package com.javaEng.javaEng.config;

import com.javaEng.javaEng.repository.CustomerRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class AdminInitializer {

    @Bean
    public CommandLineRunner createAdmin(
            CustomerRepository customerRepository,
            PasswordEncoder passwordEncoder) {

        return args -> {
            String contact = "admin@bank.com";

            if (customerRepository.findByContact(contact).isEmpty()) {
                String encodedPassword =
                        passwordEncoder.encode("Admin@12345");

                customerRepository.createAdmin(
                        "Bank Admin",
                        contact,
                        encodedPassword
                );

                System.out.println("Admin account initialized!");
            }
        };
    }
}