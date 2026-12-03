
import React, { useEffect, useState } from "react";

function Accounts() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        const response = await fetch(
          "http://localhost:8080/api/accounts",
          {
            credentials: "include",
          }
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

    fetchAccounts();
  }, []);

  if (loading) {
    return <h2>Loading accounts...</h2>;
  }

  if (error) {
    return <h2 style={{ color: "red" }}>{error}</h2>;
  }

  return (
    <div className="accounts-page">
      <div className="dashboard-header">
        <h1>Account Management</h1>
        <p>View all registered banking accounts and their balances.</p>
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
            <p>
              {accounts
                .reduce(
                  (total, account) =>
                    total + Number(account.balance),
                  0
                )
                .toLocaleString("en-IN", {
                  style: "currency",
                  currency: "INR",
                  maximumFractionDigits: 2,
                })}
            </p>
          </div>
        </div>
      </div>

      <div className="benchmark-section">
        <h2>All Bank Accounts</h2>

        <div className="table-container">
          <table className="benchmark-table">
            <thead>
              <tr>
                <th>Account ID</th>
                <th>Customer ID</th>
                <th>Balance</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {accounts.map((account) => (
                <tr key={account.accountId}>
                  <td>{account.accountId}</td>
                  <td>{account.customerId}</td>
                  <td>
                    {Number(account.balance).toLocaleString(
                      "en-IN",
                      {
                        style: "currency",
                        currency: "INR",
                        maximumFractionDigits: 2,
                      }
                    )}
                  </td>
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
      </div>
    </div>
  );
}

export default Accounts;

