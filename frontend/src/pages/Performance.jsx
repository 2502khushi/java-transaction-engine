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
  const [benchmarkRuns, setBenchmarkRuns] = useState([]);

  useEffect(() => {
    const savedRuns = localStorage.getItem("benchmarkRuns");
    setBenchmarkRuns(savedRuns ? JSON.parse(savedRuns) : []);
  }, []);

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
        <p>Analyze worker performance, throughput and execution time.</p>
      </div>

      <div className="simulation-results">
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
          <p>
            Run simulations from the Dashboard to view performance analytics.
          </p>
        </div>
      ) : (
        <>
          <div className="chart-section">
            <h2>Throughput Analysis</h2>

            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={benchmarkRuns}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="workerCount" label={{ value: "Workers", position: "insideBottom", offset: -5 }} />
                <YAxis label={{ value: "Transactions / sec", angle: -90, position: "insideLeft" }} />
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

          <div className="chart-section">
            <h2>Execution Time Analysis</h2>

            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={benchmarkRuns}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="workerCount" label={{ value: "Workers", position: "insideBottom", offset: -5 }} />
                <YAxis label={{ value: "Execution Time (ms)", angle: -90, position: "insideLeft" }} />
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

          <div className="benchmark-section">
            <h2>Performance Benchmark History</h2>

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
                      <td>{(run.totalTimeMs / 1000).toFixed(2)} sec</td>
                      <td>{run.transactionsPerSecond.toFixed(2)} txn/sec</td>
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