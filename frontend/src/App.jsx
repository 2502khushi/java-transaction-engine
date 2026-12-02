
import React, { useState } from "react";
import SideBar from "./components/SideBar";
import Dashboard from "./pages/Dashboard";
import Accounts from "./pages/Accounts";
import Transactions from "./pages/Transactions";
import AuditLogs from "./pages/AuditLogs";
import FailedTransactions from "./pages/FailedTransactions";
import Performance from "./pages/Performance";
import "./App.css";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");

  const renderPage = () => {
    switch (activePage) {
      case "Dashboard":
        return <Dashboard />;

      case "Accounts":
        return <Accounts/>;

      case "Transactions":
        return <Transactions/>;

      case "Audit Logs":
        return <AuditLogs/>;

      case "Failed Transactions":
        return <FailedTransactions/>;

      case "Performance":
        return <Performance/>;

      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="app">
      <SideBar
        activePage={activePage}
        onNavigate={setActivePage}
      />

      <main className="main-content">
        {renderPage()}
      </main>
    </div>
  );
}

export default App;
