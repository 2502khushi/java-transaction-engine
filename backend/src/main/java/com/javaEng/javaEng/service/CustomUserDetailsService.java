
package com.javaEng.javaEng.service;

import com.javaEng.javaEng.model.Customer;
import com.javaEng.javaEng.repository.CustomerRepository;

import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final CustomerRepository customerRepository;

    public CustomUserDetailsService(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String contact)
            throws UsernameNotFoundException {

        Customer customer = customerRepository.findByContact(contact)
                .orElseThrow(() ->
                        new UsernameNotFoundException("Customer not found"));

        return User.withUsername(customer.getContact())
                .password(customer.getPassword())
                .roles(customer.getRole())
                .disabled(!customer.isEnabled())
                .build();
    }
}
