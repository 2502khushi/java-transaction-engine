package com.javaEng.javaEng.controller;

import com.javaEng.javaEng.simulator.SimulationRequest;
import com.javaEng.javaEng.simulator.SimulationResult;
import com.javaEng.javaEng.simulator.TransactionSimulator;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/simulation")
public class SimulationController {

    private final TransactionSimulator transactionSimulator;

    public SimulationController(TransactionSimulator transactionSimulator) {
        this.transactionSimulator = transactionSimulator;
    }

    @PostMapping("/run")
    public SimulationResult runSimulation(
            @RequestBody SimulationRequest request) {

        return transactionSimulator.runSimulation(request);
    }
}