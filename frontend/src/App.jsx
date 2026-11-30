
import React, { useState } from "react";
import SideBar from "./components/SideBar";
import Dashboard from "./pages/Dashboard";
import Accounts from "./pages/Accounts";
import Transactions from "./pages/Transactions";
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
        return <h1>Audit Logs</h1>;

      case "Failed Transactions":
        return <h1>Failed Transactions</h1>;

      case "Performance":
        return <h1>Performance</h1>;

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
