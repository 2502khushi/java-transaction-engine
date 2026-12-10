
import React, { useEffect, useState } from "react";
import "./Dashboard.css";

function MyAccounts() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        const response = await fetch(
          "http://localhost:8080/api/accounts/my",
          { credentials: "include" }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch your accounts");
        }

        const data = await response.json();
        setAccounts(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAccounts();
  }, []);

  const totalBalance = accounts.reduce(
    (total, account) => total + Number(account.balance),
    0
  );

  const formatCurrency = (amount) =>
    Number(amount).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    });

  if (loading) return <h2>Loading your accounts...</h2>;

  if (error) return <h2 style={{ color: "red" }}>{error}</h2>;

  return (
    <div className="accounts-page">
      <div className="dashboard-header">
        <h1>My Accounts</h1>
        <p>View your banking accounts and balances.</p>
      </div>

      <div className="simulation-results">
        <div className="result-cards">
          <div className="result-card">
            <h3>Total Accounts</h3>
            <p>{accounts.length}</p>
          </div>

          <div className="result-card">
            <h3>Active Accounts</h3>
            <p>
              {accounts.filter(
                (account) => account.status === "ACTIVE"
              ).length}
            </p>
          </div>

          <div className="result-card">
            <h3>Total Balance</h3>
            <p>{formatCurrency(totalBalance)}</p>
          </div>
        </div>
      </div>

      <div className="benchmark-section">
        <h2>Your Banking Accounts</h2>

        {accounts.length === 0 ? (
          <p>You don't have any accounts yet.</p>
        ) : (
          <div className="table-container">
            <table className="benchmark-table">
              <thead>
                <tr>
                  <th>Account ID</th>
                  <th>Balance</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {accounts.map((account) => (
                  <tr key={account.accountId}>
                    <td>{account.accountId}</td>
                    <td>{formatCurrency(account.balance)}</td>
                    <td>
                      <span
                        className={
                          account.status === "ACTIVE"
                            ? "account-active"
                            : "account-inactive"
                        }
                      >
                        {account.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default MyAccounts;
