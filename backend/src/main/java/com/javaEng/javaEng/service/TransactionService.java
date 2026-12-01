package com.javaEng.javaEng.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import com.javaEng.javaEng.exception.InsufficientBalanceException;
import com.javaEng.javaEng.exception.InvalidTransactionException;

import org.springframework.stereotype.Service;

import java.math.BigDecimal;

@Service
public class TransactionService {

    private final TransactionRecordService transactionRecordService;
    private final TransactionExecutionService transactionExecutionService;
    private static final Logger logger =
        LoggerFactory.getLogger(TransactionService.class);
    public TransactionService(
            TransactionRecordService transactionRecordService,
            TransactionExecutionService transactionExecutionService) {

        this.transactionRecordService = transactionRecordService;
        this.transactionExecutionService = transactionExecutionService;
    }

    public void deposit(String transactionId, Long accountId, BigDecimal amount) {
        validateTransactionId(transactionId);
        validateAccountIds(accountId);
        validateAmount(amount);

        transactionRecordService.createPendingTransaction(
                transactionId, "DEPOSIT", amount, null, accountId
        );

        long startTime = System.nanoTime();

        try {
            transactionExecutionService.deposit(transactionId, accountId, amount);
        } catch (RuntimeException ex) {
            long durationMs = (System.nanoTime() - startTime) / 1_000_000;
            recordFailure(transactionId, ex, durationMs);
            throw ex;
        }
    }

    public void withdraw(String transactionId, Long accountId, BigDecimal amount) {
        validateTransactionId(transactionId);
        validateAccountIds(accountId);
        validateAmount(amount);

        transactionRecordService.createPendingTransaction(
                transactionId, "WITHDRAWAL", amount, accountId, null
        );

        long startTime = System.nanoTime();

try {
    transactionExecutionService.withdraw(transactionId, accountId, amount);
} catch (RuntimeException ex) {
    long durationMs = (System.nanoTime() - startTime) / 1_000_000;
    recordFailure(transactionId, ex, durationMs);
    throw ex;
}
    }

    public void transfer(String transactionId, Long sourceAccountId,
                        Long destinationAccountId, BigDecimal amount) {
        validateTransactionId(transactionId);
        validateAccountIds(sourceAccountId,destinationAccountId);
        validateAmount(amount);

        if (sourceAccountId.equals(destinationAccountId)) {
            throw new InvalidTransactionException(
                    "Source and destination accounts cannot be the same"
            );
        }

        transactionRecordService.createPendingTransaction(
                transactionId, "TRANSFER", amount,
                sourceAccountId, destinationAccountId
        );

        long startTime = System.nanoTime();

        try {
            transactionExecutionService.transfer(
                    transactionId, sourceAccountId, destinationAccountId, amount
            );
        } catch (RuntimeException ex) {
            long durationMs = (System.nanoTime() - startTime) / 1_000_000;
            recordFailure(transactionId, ex, durationMs);
            throw ex;
        }
    }

    private void validateAmount(BigDecimal amount) {

        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new InvalidTransactionException(
                    "Transaction amount must be greater than zero"
            );
        }
    }
    private void validateTransactionId(String transactionId) {
    if (transactionId == null || transactionId.isBlank()) {
        throw new InvalidTransactionException(
                "Transaction ID cannot be empty"
        );
    }
    }
     private void validateAccountIds(Long... accountIds) {
    for (Long accountId : accountIds) {
        if (accountId == null || accountId <= 0) {
            throw new InvalidTransactionException(
                    "Account ID must be a positive number"
            );
        }
    }
    }
     private void recordFailure(String transactionId, RuntimeException ex, long durationMs) {
    String status = "REJECTED";
    String category = "BUSINESS_VALIDATION";

    if (!(ex instanceof InvalidTransactionException
            || ex instanceof InsufficientBalanceException
            || ex instanceof com.javaEng.javaEng.exception.AccountNotFoundException)) {
        status = "FAILED";
        category = "SYSTEM_ERROR";
    }

    logger.error(
            "transactionId={} thread={} result={} errorCategory={} error={}",
            transactionId,
            Thread.currentThread().getName(),
            status,
            category,
            ex.getMessage()
    );

    transactionRecordService.markFailure(
            transactionId, status, category, ex.getMessage(),durationMs);
    }
   
}