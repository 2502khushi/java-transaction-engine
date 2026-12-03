package com.javaEng.javaEng.controller;

import com.javaEng.javaEng.simulator.SimulationRequest;
import com.javaEng.javaEng.simulator.SimulationResult;
import com.javaEng.javaEng.simulator.TransactionSimulator;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/simulation")
public class SimulationController {

    private final TransactionSimulator transactionSimulator;

    public SimulationController(TransactionSimulator transactionSimulator) {
        this.transactionSimulator = transactionSimulator;
    }
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/run")
    public SimulationResult runSimulation(
            @RequestBody SimulationRequest request) {

        return transactionSimulator.runSimulation(request);
    }
}