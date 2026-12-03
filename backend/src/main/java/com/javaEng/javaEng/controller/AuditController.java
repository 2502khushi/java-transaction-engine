package com.javaEng.javaEng.controller;

import com.javaEng.javaEng.repository.AuditRepository;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/audit")
@CrossOrigin(origins = "http://localhost:5173")
public class AuditController {

    private final AuditRepository auditRepository;

    public AuditController(AuditRepository auditRepository) {
        this.auditRepository = auditRepository;
    }
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public List<Map<String, Object>> getAllAuditLogs() {
        return auditRepository.findAll();
    }
}