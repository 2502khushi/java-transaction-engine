import React, { useEffect, useState } from "react";

function FailedTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("http://localhost:8080/api/failed-transactions", {
  credentials: "include",
  })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch failed transactions");
        }
        return response.json();
      })
      .then((data) => setTransactions(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <h2>Loading failed transactions...</h2>;
  if (error) return <h2 style={{ color: "red" }}>{error}</h2>;

  const getValue = (transaction, key) =>
    transaction[key] ??
    transaction[key.toUpperCase()] ??
    transaction[key.toLowerCase()] ??
    "-";

  return (
    <div className="transactions-page">
      <div className="dashboard-header">
        <h1>Failed Transactions</h1>
        <p>Monitor rejected transactions and their failure reasons.</p>
      </div>

      <div className="simulation-results">
        <div className="result-cards">
          <div className="result-card">
            <h3>Total Failed Transactions</h3>
            <p>{transactions.length}</p>
          </div>
        </div>
      </div>

      <div className="benchmark-section">
        <h2>Failure History</h2>

        <div className="table-container">
          <table className="benchmark-table">
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Error Category</th>
                <th>Reason</th>
                <th>Failed At</th>
              </tr>
            </thead>

            <tbody>
              {transactions.map((transaction, index) => (
                <tr key={getValue(transaction, "transaction_id") ?? index}>
                  <td>{getValue(transaction, "transaction_id")}</td>
                  <td>{getValue(transaction, "error_category")}</td>
                  <td>{getValue(transaction, "reason")}</td>
                  <td>{getValue(transaction, "failed_at")}</td>
                </tr>
              ))}

              {transactions.length === 0 && (
                <tr>
                  <td colSpan="4">No failed transactions found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default FailedTransactions;