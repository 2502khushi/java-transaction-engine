
import React, { useEffect, useState } from "react";
import "./Dashboard.css";

function MyTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTransactions = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `http://localhost:8080/api/transactions?page=${page}&size=10`,
        { credentials: "include" }
      );

      if (!response.ok) {
        throw new Error(
          response.status === 401
            ? "Your session has expired. Please log in again."
            : "Failed to fetch transactions."
        );
      }

      const data = await response.json();

      setTransactions(data.transactions || []);
      setTotalPages(data.totalPages || 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [page]);

  const getStatusStyle = (status) => {
    switch (status) {
      case "SUCCESS":
        return { color: "#15803d", background: "#dcfce7" };
      case "FAILED":
      case "REJECTED":
        return { color: "#b91c1c", background: "#fee2e2" };
      case "PENDING":
        return { color: "#a16207", background: "#fef3c7" };
      default:
        return { color: "#475569", background: "#e2e8f0" };
    }
  };

  const getTypeStyle = (type) => {
    switch (type) {
      case "DEPOSIT":
        return "#15803d";
      case "WITHDRAW":
      case "WITHDRAWAL":
        return "#dc2626";
      case "TRANSFER":
        return "#2563eb";
      default:
        return "#334155";
    }
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>My Transactions</h1>
        <p>View your deposits, withdrawals and transfers.</p>
      </div>

      <div className="benchmark-section">
        <div style={{
          display: "flex",
          justifyContent: "flex-end",
          marginBottom: "20px"
        }}>
          <button onClick={fetchTransactions} disabled={loading}>
            {loading ? "Loading..." : "Refresh Transactions"}
          </button>
        </div>

        {loading ? (
          <p>Loading transactions...</p>
        ) : error ? (
          <p style={{ color: "red" }}>{error}</p>
        ) : transactions.length === 0 ? (
          <p>No transactions found.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table>
              <thead>
                <tr>
                  <th>Transaction ID</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Source Account</th>
                  <th>Destination Account</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {transactions.map((transaction) => (
                  <tr key={transaction.transactionId}>
                    <td>{transaction.transactionId}</td>

                    <td style={{
                      color: getTypeStyle(transaction.type),
                      fontWeight: "600"
                    }}>
                      {transaction.type}
                    </td>

                    <td style={{ fontWeight: "600" }}>
                      ₹{Number(transaction.amount).toLocaleString("en-IN")}
                    </td>

                    <td>{transaction.sourceAccount ?? "-"}</td>

                    <td>{transaction.destinationAccount ?? "-"}</td>

                    <td>
                      <span style={{
                        ...getStatusStyle(transaction.status),
                        padding: "5px 10px",
                        borderRadius: "20px",
                        fontSize: "12px",
                        fontWeight: "600"
                      }}>
                        {transaction.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && totalPages > 1 && (
          <div style={{ marginTop: "20px" }}>
            <button
              onClick={() => setPage((prev) => prev - 1)}
              disabled={page === 0}
            >
              Previous
            </button>

            <span style={{ margin: "0 15px" }}>
              Page {page + 1} of {totalPages}
            </span>

            <button
              onClick={() => setPage((prev) => prev + 1)}
              disabled={page >= totalPages - 1}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default MyTransactions;
