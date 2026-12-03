import React, { useEffect, useState } from "react";

function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("http://localhost:8080/api/audit", {
  credentials: "include",
})
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch audit logs");
        }
        return response.json();
      })
      .then((data) => setLogs(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <h2>Loading audit logs...</h2>;
  if (error) return <h2 style={{ color: "red" }}>{error}</h2>;

  const getValue = (log, key) =>
    log[key] ?? log[key.toUpperCase()] ?? log[key.toLowerCase()] ?? "-";

  return (
    <div className="transactions-page">
      <div className="dashboard-header">
        <h1>Audit Logs</h1>
        <p>Monitor transaction events, execution details and system activity.</p>
      </div>

      <div className="simulation-results">
        <div className="result-cards">
          <div className="result-card">
            <h3>Total Audit Records</h3>
            <p>{logs.length}</p>
          </div>

          <div className="result-card">
            <h3>Successful</h3>
            <p>
              {logs.filter((log) => getValue(log, "result") === "SUCCESS").length}
            </p>
          </div>

          <div className="result-card">
            <h3>Failed</h3>
            <p>
              {logs.filter((log) => getValue(log, "result") === "FAILED").length}
            </p>
          </div>
        </div>
      </div>

      <div className="benchmark-section">
        <h2>Audit History</h2>

        <div className="table-container">
          <table className="benchmark-table">
            <thead>
              <tr>
                <th>Audit ID</th>
                <th>Transaction ID</th>
                <th>Timestamp</th>
                <th>Thread</th>
                <th>Operation</th>
                <th>Duration</th>
                <th>Result</th>
                <th>Details</th>
              </tr>
            </thead>

            <tbody>
              {logs.map((log, index) => (
                <tr key={getValue(log, "audit_id") ?? index}>
                  <td>{getValue(log, "audit_id")}</td>
                  <td>{getValue(log, "transaction_id")}</td>
                  <td>{getValue(log, "event_timestamp")}</td>
                  <td>{getValue(log, "thread_name")}</td>
                  <td>{getValue(log, "operation")}</td>
                  <td>{getValue(log, "duration_ms")} ms</td>
                  <td>{getValue(log, "result")}</td>
                  <td>{getValue(log, "details")}</td>
                </tr>
              ))}

              {logs.length === 0 && (
                <tr>
                  <td colSpan="8">No audit records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AuditLogs;