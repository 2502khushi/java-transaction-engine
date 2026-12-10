import React from "react";
import "./Dashboard.css";

function AdminDashboard({ onNavigate, user }) {
  return (
    <div className="dashboard">

      {/* Dashboard Header */}
      <div className="dashboard-header">
        <h1 className="welcome-title">
          Welcome, {user?.name || "User"}
        </h1>

        <p>
          Monitor transactions, accounts, and system performance.
        </p>
      </div>

      {/* Quick Navigation Cards */}
      <div className="quick-navigation">
        <h2>Quick Access</h2>

        <div className="navigation-cards">

          <div
            className="navigation-card accounts-card"
            onClick={() => onNavigate("Accounts")}
          >
            <span className="navigation-icon">💳</span>
            <h3>Accounts</h3>
            <p>View and manage bank accounts</p>
            <span className="card-link">Explore →</span>
          </div>

          <div
            className="navigation-card transactions-card"
            onClick={() => onNavigate("Transactions")}
          >
            <span className="navigation-icon">↔️</span>
            <h3>Transactions</h3>
            <p>View and manage transactions</p>
            <span className="card-link">Explore →</span>
          </div>

          <div
            className="navigation-card audit-card"
            onClick={() => onNavigate("Audit Logs")}
          >
            <span className="navigation-icon">📋</span>
            <h3>Audit Logs</h3>
            <p>Track transaction activities</p>
            <span className="card-link">Explore →</span>
          </div>

          <div
            className="navigation-card failed-card"
            onClick={() => onNavigate("Failed Transactions")}
          >
            <span className="navigation-icon">⚠️</span>
            <h3>Failed Transactions</h3>
            <p>Review unsuccessful transactions</p>
            <span className="card-link">Explore →</span>
          </div>

          <div
            className="navigation-card performance-card"
            onClick={() => onNavigate("Performance")}
          >
            <span className="navigation-icon">📊</span>
            <h3>Performance</h3>
            <p>Monitor system performance</p>
            <span className="card-link">Explore →</span>
          </div>

        </div>
      </div>

    </div>
  );
}

export default AdminDashboard;
