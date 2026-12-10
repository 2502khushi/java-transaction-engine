
import React from "react";
import "./Dashboard.css";

function CustomerDashboard({ user, onNavigate }) {
  return (
    <div className="dashboard">

      <div className="dashboard-header">
        <h1 className="welcome-title">
          Welcome, {user?.name || "Customer"}
        </h1>
        <p>
          Manage your accounts and transactions securely.
        </p>
      </div>

      <div className="quick-navigation">
        <h2>My Banking</h2>

        <div className="navigation-cards">

          <div
            className="navigation-card accounts-card"
            onClick={() => onNavigate("My Accounts")}
          >
            <span className="navigation-icon">💳</span>
            <h3>My Accounts</h3>
            <p>View your accounts and balances</p>
            <span className="card-link">Explore →</span>
          </div>

          <div
            className="navigation-card transactions-card"
            onClick={() => onNavigate("My Transactions")}
          >
            <span className="navigation-icon">📋</span>
            <h3>My Transactions</h3>
            <p>View your transaction history</p>
            <span className="card-link">Explore →</span>
          </div>

          <div
            className="navigation-card performance-card"
            onClick={() => onNavigate("Deposit")}
          >
            <span className="navigation-icon">💰</span>
            <h3>Deposit</h3>
            <p>Add money to your account</p>
            <span className="card-link">Explore →</span>
          </div>

          <div
            className="navigation-card audit-card"
            onClick={() => onNavigate("Withdraw")}
          >
            <span className="navigation-icon">💸</span>
            <h3>Withdraw</h3>
            <p>Withdraw money from your account</p>
            <span className="card-link">Explore →</span>
          </div>

          <div
            className="navigation-card failed-card"
            onClick={() => onNavigate("Transfer")}
          >
            <span className="navigation-icon">↔️</span>
            <h3>Transfer</h3>
            <p>Transfer money to another account</p>
            <span className="card-link">Explore →</span>
          </div>

        </div>
      </div>

    </div>
  );
}

export default CustomerDashboard;
