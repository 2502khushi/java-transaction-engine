
import React, { useState, useEffect } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

function Performance() {
  const [transactions, setTransactions] = useState(10000);
  const [workers, setWorkers] = useState(1);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [benchmarkRuns, setBenchmarkRuns] = useState(() => {
    const savedRuns = localStorage.getItem("benchmarkRuns");
    return savedRuns ? JSON.parse(savedRuns) : [];
  });

  useEffect(() => {
    localStorage.setItem(
      "benchmarkRuns",
      JSON.stringify(benchmarkRuns)
    );
  }, [benchmarkRuns]);

  const runSimulation = async () => {
    if (transactions <= 0) {
      setError("Transaction count must be greater than zero.");
      return;
    }

    setLoading(true);
    setResult(null);
    setError("");

    try {
      const response = await fetch(
        "http://localhost:8080/api/simulation/run",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            totalTransactions: Number(transactions),
            workerCount: Number(workers),
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();

      setResult(data);
      setBenchmarkRuns((prev) => [...prev, data]);
    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Unable to connect to the backend. Make sure Spring Boot is running."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  const clearBenchmarks = () => {
    setBenchmarkRuns([]);
    setResult(null);
    setError("");
  };

  const baselineRun = benchmarkRuns.find(
    (run) => run.workerCount === 1
  );

  const calculateSpeedup = (run) => {
    if (!baselineRun || baselineRun.transactionsPerSecond === 0) {
      return "N/A";
    }

    return (
      run.transactionsPerSecond /
      baselineRun.transactionsPerSecond
    ).toFixed(2) + "x";
  };

  const highestThroughput = benchmarkRuns.length
    ? Math.max(...benchmarkRuns.map((run) => run.transactionsPerSecond))
    : 0;

  const fastestRun = benchmarkRuns.length
    ? benchmarkRuns.reduce((fastest, run) =>
        run.totalTimeMs < fastest.totalTimeMs ? run : fastest
      )
    : null;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Performance Analytics</h1>
        <p>
          Run transaction simulations and analyze system performance.
        </p>
      </div>

      {/* Transaction Simulation */}
      <div className="simulation-controls">
        <h2>Transaction Simulation</h2>

        <div className="controls-grid">
          <div className="control-group">
            <label>Number of Transactions</label>
            <input
              type="number"
              min="1"
              value={transactions}
              onChange={(e) =>
                setTransactions(Number(e.target.value))
              }
              disabled={loading}
            />
          </div>

          <div className="control-group">
            <label>Worker Count</label>
            <select
              value={workers}
              onChange={(e) =>
                setWorkers(Number(e.target.value))
              }
              disabled={loading}
            >
              <option value={1}>1 Worker</option>
              <option value={5}>5 Workers</option>
              <option value={10}>10 Workers</option>
              <option value={20}>20 Workers</option>
            </select>
          </div>

          <div className="control-group button-group">
            <button onClick={runSimulation} disabled={loading}>
              {loading
                ? "Processing Transactions..."
                : "Run Simulation"}
            </button>
          </div>
        </div>

        {loading && (
          <p className="loading-message">
            Simulation in progress. Please wait...
          </p>
        )}

        {error && (
          <p className="error-message">{error}</p>
        )}
      </div>

      {/* Latest Simulation Results */}
      {result && (
        <div className="simulation-results">
          <h2>Latest Simulation Results</h2>

          <div className="result-cards">
            <div className="result-card">
              <h3>Total Transactions</h3>
              <p>{result.totalTransactions}</p>
            </div>

            <div className="result-card">
              <h3>Successful</h3>
              <p>{result.successfulTransactions}</p>
            </div>

            <div className="result-card">
              <h3>Failed</h3>
              <p>{result.failedTransactions}</p>
            </div>

            <div className="result-card">
              <h3>Workers</h3>
              <p>{result.workerCount}</p>
            </div>

            <div className="result-card">
              <h3>Execution Time</h3>
              <p>{(result.totalTimeMs / 1000).toFixed(2)} sec</p>
            </div>

            <div className="result-card">
              <h3>Throughput</h3>
              <p>{result.transactionsPerSecond.toFixed(2)} txn/sec</p>
            </div>
          </div>
        </div>
      )}

      {/* Performance Summary */}
      <div className="simulation-results">
        <h2>Performance Overview</h2>

        <div className="result-cards">
          <div className="result-card">
            <h3>Benchmark Runs</h3>
            <p>{benchmarkRuns.length}</p>
          </div>

          <div className="result-card">
            <h3>Highest Throughput</h3>
            <p>{highestThroughput.toFixed(2)} txn/sec</p>
          </div>

          <div className="result-card">
            <h3>Fastest Run</h3>
            <p>
              {fastestRun
                ? `${(fastestRun.totalTimeMs / 1000).toFixed(2)} sec`
                : "N/A"}
            </p>
          </div>

          <div className="result-card">
            <h3>Fastest Run Workers</h3>
            <p>{fastestRun ? fastestRun.workerCount : "N/A"}</p>
          </div>
        </div>
      </div>

      {benchmarkRuns.length === 0 ? (
        <div className="benchmark-section">
          <h2>No Benchmark Data</h2>
          <p>Run a simulation to view performance analytics.</p>
        </div>
      ) : (
        <>
          {/* Throughput Analysis */}
          <div className="chart-section">
            <h2>Throughput Analysis</h2>

            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={benchmarkRuns}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="workerCount" />
                <YAxis />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="transactionsPerSecond"
                  name="Throughput"
                  stroke="#38bdf8"
                  strokeWidth={3}
                  dot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Execution Time Analysis */}
          <div className="chart-section">
            <h2>Execution Time Analysis</h2>

            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={benchmarkRuns}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="workerCount" />
                <YAxis />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="totalTimeMs"
                  name="Execution Time"
                  stroke="#f97316"
                  strokeWidth={3}
                  dot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Benchmark History */}
          <div className="benchmark-section">
            <div className="benchmark-header">
              <h2>Performance Benchmark History</h2>

              <button
                className="clear-button"
                onClick={clearBenchmarks}
                disabled={loading}
              >
                Clear Results
              </button>
            </div>

            <div className="table-container">
              <table className="benchmark-table">
                <thead>
                  <tr>
                    <th>Transactions</th>
                    <th>Workers</th>
                    <th>Execution Time</th>
                    <th>Throughput</th>
                    <th>Speedup</th>
                  </tr>
                </thead>

                <tbody>
                  {benchmarkRuns.map((run, index) => (
                    <tr key={index}>
                      <td>{run.totalTransactions}</td>
                      <td>{run.workerCount}</td>
                      <td>
                        {(run.totalTimeMs / 1000).toFixed(2)} sec
                      </td>
                      <td>
                        {run.transactionsPerSecond.toFixed(2)} txn/sec
                      </td>
                      <td>{calculateSpeedup(run)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Performance;
