
import React, { useEffect, useState } from "react";

function Transactions({ user }) {
  const [transactions, setTransactions] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState("");

  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const isAdmin = user?.role === "ADMIN";

  // Fetch customers for the admin dropdown
  useEffect(() => {
    if (!isAdmin) return;

    const fetchCustomers = async () => {
      try {
        const response = await fetch(
          "http://localhost:8080/api/customers",
          { credentials: "include" }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch customers");
        }

        const data = await response.json();
        setCustomers(data);
      } catch (err) {
        setError(err.message);
      }
    };

    fetchCustomers();
  }, [isAdmin]);

  // Fetch transactions
  useEffect(() => {
    const fetchTransactions = async () => {
      setLoading(true);
      setError("");

      try {
        const endpoint = selectedCustomer
          ? `http://localhost:8080/api/transactions/customer/${selectedCustomer}?page=${currentPage}&size=${pageSize}`
          : `http://localhost:8080/api/transactions?page=${currentPage}&size=${pageSize}`;

        const response = await fetch(endpoint, {
          credentials: "include",
        });

        if (!response.ok) {
          throw new Error("Failed to fetch transactions");
        }

        const data = await response.json();

        setTransactions(data.transactions);
        setTotalRecords(data.totalRecords);
        setTotalPages(data.totalPages);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, [currentPage, pageSize, selectedCustomer]);

  const formatAmount = (amount) =>
    Number(amount).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    });

  const successfulTransactions = transactions.filter(
    (t) => t.status === "SUCCESS"
  ).length;

  const failedTransactions = transactions.filter(
    (t) => t.status === "FAILED"
  ).length;

  if (loading) return <h2>Loading transactions...</h2>;

  if (error) {
    return <h2 style={{ color: "red" }}>{error}</h2>;
  }

  return (
    <div className="transactions-page">
      <div className="dashboard-header">
        <h1>Transaction Management</h1>
        <p>Monitor banking transactions and their statuses.</p>
      </div>

      <div className="simulation-results">
        <div className="result-cards">
          <div className="result-card">
            <h3>Total Transactions</h3>
            <p>{totalRecords.toLocaleString("en-IN")}</p>
          </div>

          <div className="result-card">
            <h3>Successful (Current Page)</h3>
            <p>{successfulTransactions}</p>
          </div>

          <div className="result-card">
            <h3>Failed (Current Page)</h3>
            <p>{failedTransactions}</p>
          </div>
        </div>
      </div>

      <div className="benchmark-section">
        <div className="transaction-pagination-header">
          <h2>Transaction History</h2>

          <div>
            {isAdmin && (
              <>
                <label htmlFor="customerFilter">
                  Select Customer:{" "}
                </label>

                <select
                  id="customerFilter"
                  value={selectedCustomer}
                  onChange={(e) => {
                    setSelectedCustomer(e.target.value);
                    setCurrentPage(0);
                  }}
                >
                  <option value="">All Customers</option>

                  {customers.map((customer) => (
                    <option
                      key={customer.customerId}
                      value={customer.customerId}
                    >
                      {customer.name} ({customer.contact})
                    </option>
                  ))}
                </select>
              </>
            )}

            <label htmlFor="pageSize">
              Records per page:{" "}
            </label>

            <select
              id="pageSize"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(0);
              }}
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
          </div>
        </div>

        <div className="table-container">
          <table className="benchmark-table">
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
                  <td>{transaction.type}</td>
                  <td>{formatAmount(transaction.amount)}</td>
                  <td>{transaction.sourceAccount ?? "-"}</td>
                  <td>{transaction.destinationAccount ?? "-"}</td>
                  <td>{transaction.status}</td>
                </tr>
              ))}

              {transactions.length === 0 && (
                <tr>
                  <td colSpan="6">No transactions found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="pagination-controls">
          <button
            onClick={() => setCurrentPage((prev) => prev - 1)}
            disabled={currentPage === 0}
          >
            Previous
          </button>

          <span>
            Page {totalPages === 0 ? 0 : currentPage + 1} of {totalPages}
          </span>

          <button
            onClick={() => setCurrentPage((prev) => prev + 1)}
            disabled={currentPage + 1 >= totalPages}
          >
            Next
          </button>
        </div>

        <p className="pagination-info">
          Showing {totalRecords === 0 ? 0 : currentPage * pageSize + 1}
          {" - "}
          {Math.min((currentPage + 1) * pageSize, totalRecords)}
          {" of "}
          {totalRecords.toLocaleString("en-IN")} transactions
        </p>
      </div>
    </div>
  );
}

export default Transactions;
