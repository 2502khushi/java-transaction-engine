
import React, { useEffect, useState } from "react";
import "./Dashboard.css";

function Withdraw() {
  const [accounts, setAccounts] = useState([]);
  const [accountId, setAccountId] = useState("");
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

      const data = await response.json();
      setAccounts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const handleWithdraw = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!accountId || !amount || Number(amount) <= 0) {
      setError("Please select an account and enter a valid amount.");
      return;
    }

    const selectedAccount = accounts.find(
      (account) => account.accountId === Number(accountId)
    );

    if (Number(amount) > Number(selectedAccount.balance)) {
      setError("Insufficient balance.");
      return;
    }

    setSubmitting(true);

    try {
      const params = new URLSearchParams({
        transactionId: `WTH-${crypto.randomUUID()}`,
        accountId: accountId,
        amount: amount,
      });

      const response = await fetch(
        `http://localhost:8080/api/transactions/withdraw?${params}`,
        {
          method: "POST",
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error(await response.text() || "Withdrawal failed");
      }

      setMessage("Withdrawal successful!");
      setAmount("");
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
        <h1>Withdraw Money</h1>
        <p>Withdraw money from your banking account securely.</p>
      </div>

      <div className="transaction-card">
        <div className="transaction-card-heading">
          <div className="transaction-icon withdraw-icon">↑</div>
          <div>
            <h2>Make a Withdrawal</h2>
            <p>Select your account and enter the amount you want to withdraw.</p>
          </div>
        </div>

        {activeAccounts.length === 0 ? (
          <p className="transaction-error">
            You don't have any active accounts available for withdrawals.
          </p>
        ) : (
          <form onSubmit={handleWithdraw} className="transaction-form">
            <div className="transaction-field">
              <label htmlFor="withdraw-account">Select Account</label>
              <select
                id="withdraw-account"
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                required
              >
                <option value="">Choose an account</option>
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
              <label htmlFor="withdraw-amount">Amount (₹)</label>
              <input
                id="withdraw-amount"
                type="number"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter withdrawal amount"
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
              className="transaction-submit withdraw-button"
              disabled={submitting}
            >
              {submitting ? "Processing Withdrawal..." : "Withdraw Money"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default Withdraw;
