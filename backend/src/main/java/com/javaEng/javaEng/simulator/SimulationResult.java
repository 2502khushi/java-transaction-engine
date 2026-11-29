package com.javaEng.javaEng.simulator;

public class SimulationResult {

    private int totalTransactions;
    private int successfulTransactions;
    private int failedTransactions;
    private int workerCount;
    private long totalTimeMs;
    private double transactionsPerSecond;

    public SimulationResult() {
    }

    public SimulationResult(int totalTransactions, int successfulTransactions,
                           int failedTransactions, int workerCount,
                           long totalTimeMs, double transactionsPerSecond) {
        this.totalTransactions = totalTransactions;
        this.successfulTransactions = successfulTransactions;
        this.failedTransactions = failedTransactions;
        this.workerCount = workerCount;
        this.totalTimeMs = totalTimeMs;
        this.transactionsPerSecond = transactionsPerSecond;
    }

    public int getTotalTransactions() {
        return totalTransactions;
    }

    public int getSuccessfulTransactions() {
        return successfulTransactions;
    }

    public int getFailedTransactions() {
        return failedTransactions;
    }

    public int getWorkerCount() {
        return workerCount;
    }

    public long getTotalTimeMs() {
        return totalTimeMs;
    }

    public double getTransactionsPerSecond() {
        return transactionsPerSecond;
    }
}