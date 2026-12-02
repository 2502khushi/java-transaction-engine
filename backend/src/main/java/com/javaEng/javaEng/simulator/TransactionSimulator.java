package com.javaEng.javaEng.simulator;

import com.javaEng.javaEng.service.TransactionService;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

@Component
public class TransactionSimulator {

    private final TransactionService transactionService;

    private static final List<Long> SIMULATION_ACCOUNT_IDS =
            List.of(6L, 7L, 8L, 9L, 10L);

    public TransactionSimulator(TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    public SimulationResult runSimulation(SimulationRequest request) {

        int totalTransactions = request.getTotalTransactions();
        int workerCount = request.getWorkerCount();

        if (totalTransactions <= 0) {
            throw new IllegalArgumentException(
                    "Total transactions must be greater than zero");
        }

        if (!List.of(1, 5, 10, 20).contains(workerCount)) {
            throw new IllegalArgumentException(
                    "Worker count must be 1, 5, 10 or 20");
        }

        AtomicInteger successfulTransactions = new AtomicInteger(0);
        AtomicInteger failedTransactions = new AtomicInteger(0);

        ThreadPoolExecutor executor = new ThreadPoolExecutor(
                workerCount,
                workerCount,
                0L,
                TimeUnit.MILLISECONDS,
                new ArrayBlockingQueue<>(1000),
                new ThreadPoolExecutor.CallerRunsPolicy()
        );

        long startTime = System.currentTimeMillis();

        try {

            List<Future<?>> futures = new java.util.ArrayList<>();

            for (int i = 0; i < totalTransactions; i++) {

                String transactionId = "SIM-" + UUID.randomUUID();

                futures.add(executor.submit(() -> {

                    try {

                        long accountId = SIMULATION_ACCOUNT_IDS.get(
                                ThreadLocalRandom.current().nextInt(
                                        SIMULATION_ACCOUNT_IDS.size()));

                        BigDecimal amount = BigDecimal.valueOf(
                                ThreadLocalRandom.current().nextInt(10, 501));

                        if (ThreadLocalRandom.current().nextBoolean()) {

                            transactionService.deposit(
                                    transactionId, accountId, amount);

                        } else {

                            transactionService.withdraw(
                                    transactionId, accountId, amount);
                        }

                        successfulTransactions.incrementAndGet();

                    } catch (Exception ex) {

                        failedTransactions.incrementAndGet();
                    }
                }));
            }

            for (Future<?> future : futures) {
                future.get();
            }

        } catch (InterruptedException ex) {

            Thread.currentThread().interrupt();
            throw new RuntimeException("Simulation interrupted", ex);

        } catch (ExecutionException ex) {

            throw new RuntimeException("Simulation execution failed", ex);

        } finally {

            executor.shutdown();
            try {
                if (!executor.awaitTermination(60, TimeUnit.SECONDS)) {
                    executor.shutdownNow();
                }
            } catch (InterruptedException ex) {
                executor.shutdownNow();
                Thread.currentThread().interrupt();
            }
        }

        long totalTimeMs = System.currentTimeMillis() - startTime;

        double transactionsPerSecond =
                totalTimeMs == 0
                        ? totalTransactions
                        : (totalTransactions * 1000.0) / totalTimeMs;

        return new SimulationResult(
                totalTransactions,
                successfulTransactions.get(),
                failedTransactions.get(),
                workerCount,
                totalTimeMs,
                transactionsPerSecond
        );
    }
}