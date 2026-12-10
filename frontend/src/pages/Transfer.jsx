
import React, { useEffect, useState } from "react";
import "./Dashboard.css";

function Transfer() {
  const [accounts, setAccounts] = useState([]);
  const [sourceAccountId, setSourceAccountId] = useState("");
  const [destinationAccountId, setDestinationAccountId] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchAccounts = async () => {
    try {
      const response = await fetch(
        "http://localhost:8080/api/accounts/my",
        { credentials: "include" }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch accounts");
      }

      setAccounts(await response.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const handleTransfer = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (
      !sourceAccountId ||
      !destinationAccountId ||
      !amount ||
      Number(amount) <= 0
    ) {
      setError("Please enter all details correctly.");
      return;
    }

    if (Number(sourceAccountId) === Number(destinationAccountId)) {
      setError("Source and destination accounts cannot be the same.");
      return;
    }

    const sourceAccount = accounts.find(
      (account) => account.accountId === Number(sourceAccountId)
    );

    if (!sourceAccount) {
      setError("Please select a valid source account.");
      return;
    }

    if (Number(amount) > Number(sourceAccount.balance)) {
      setError("Insufficient balance.");
      return;
    }

    setSubmitting(true);

    try {
      const params = new URLSearchParams({
        transactionId: `TRF-${crypto.randomUUID()}`,
        sourceAccountId,
        destinationAccountId,
        amount,
      });

      const response = await fetch(
        `http://localhost:8080/api/transactions/transfer?${params}`,
        {
          method: "POST",
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error(await response.text() || "Transfer failed");
      }

      setMessage("Transfer successful!");
      setAmount("");
      setDestinationAccountId("");
      await fetchAccounts();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <h2>Loading accounts...</h2>;

  const activeAccounts = accounts.filter(
    (account) => account.status === "ACTIVE"
  );

  return (
    <div className="dashboard transaction-page">
      <div className="dashboard-header">
        <h1>Transfer Money</h1>
        <p>Transfer money securely to another bank account.</p>
      </div>

      <div className="transaction-card">
        <div className="transaction-card-heading">
          <div className="transaction-icon transfer-icon">⇄</div>
          <div>
            <h2>Make a Transfer</h2>
            <p>Send money securely from your account to another account.</p>
          </div>
        </div>

        {activeAccounts.length === 0 ? (
          <p className="transaction-error">
            You don't have any active accounts available for transfers.
          </p>
        ) : (
          <form onSubmit={handleTransfer} className="transaction-form">
            <div className="transaction-field">
              <label htmlFor="source-account">From Account</label>
              <select
                id="source-account"
                value={sourceAccountId}
                onChange={(e) => setSourceAccountId(e.target.value)}
                required
              >
                <option value="">Select source account</option>
                {activeAccounts.map((account) => (
                  <option
                    key={account.accountId}
                    value={account.accountId}
                  >
                    Account #{account.accountId} — ₹
                    {Number(account.balance).toLocaleString("en-IN")}
                  </option>
                ))}
              </select>
            </div>

            <div className="transaction-field">
              <label htmlFor="destination-account">
                Destination Account ID
              </label>
              <input
                id="destination-account"
                type="number"
                min="1"
                value={destinationAccountId}
                onChange={(e) => setDestinationAccountId(e.target.value)}
                placeholder="Enter recipient account ID"
                required
              />
              <small className="transaction-hint">
                Enter the account ID of the person receiving the money.
              </small>
            </div>

            <div className="transaction-field">
              <label htmlFor="transfer-amount">Amount (₹)</label>
              <input
                id="transfer-amount"
                type="number"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter transfer amount"
                required
              />
            </div>

            {message && (
              <div className="transaction-success">{message}</div>
            )}

            {error && (
              <div className="transaction-error">{error}</div>
            )}

            <button
              type="submit"
              className="transaction-submit transfer-button"
              disabled={submitting}
            >
              {submitting ? "Processing Transfer..." : "Transfer Money"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default Transfer;
