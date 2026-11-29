package com.javaEng.javaEng.simulator;

public class SimulationRequest {

    private int totalTransactions;
    private int workerCount;

    public SimulationRequest() {
    }

    public SimulationRequest(int totalTransactions, int workerCount) {
        this.totalTransactions = totalTransactions;
        this.workerCount = workerCount;
    }

    public int getTotalTransactions() {
        return totalTransactions;
    }

    public void setTotalTransactions(int totalTransactions) {
        this.totalTransactions = totalTransactions;
    }

    public int getWorkerCount() {
        return workerCount;
    }

    public void setWorkerCount(int workerCount) {
        this.workerCount = workerCount;
    }
}