
import React, { useEffect, useState } from "react";
import SideBar from "./components/SideBar";
import Dashboard from "./pages/Dashboard";
import Accounts from "./pages/Accounts";
import Transactions from "./pages/Transactions";
import AuditLogs from "./pages/AuditLogs";
import FailedTransactions from "./pages/FailedTransactions";
import Performance from "./pages/Performance";
import Login from "./pages/Login";
import "./App.css";

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activePage, setActivePage] = useState("Dashboard");
  useEffect(() => {
  window.history.replaceState(
    { page: "Dashboard" },
    "",
    window.location.pathname
  );

  const handlePopState = (event) => {
    setActivePage(event.state?.page || "Dashboard");
  };

  window.addEventListener("popstate", handlePopState);

  return () => {
    window.removeEventListener("popstate", handlePopState);
  };
}, []);
  useEffect(() => {
    fetch("http://localhost:8080/api/auth/me", {
      credentials: "include",
    })
      .then(async (response) => {
        if (response.ok) {
          setUser(await response.json());
        }
      })
      .catch((error) => console.error("Session check failed:", error))
      .finally(() => setLoading(false));
  }, []);
  const navigateToPage = (page) => {
  window.history.pushState(
    { page: page },
    "",
    window.location.pathname
  );

  setActivePage(page);
};
  const renderPage = () => {
    switch (activePage) {
      case "Dashboard":
        return <Dashboard onNavigate={navigateToPage} user={user}/>;
      case "Accounts":
        return <Accounts />;
      case "Transactions":
        return <Transactions user={user} />;
      case "Audit Logs":
        return <AuditLogs />;
      case "Failed Transactions":
        return <FailedTransactions />;
      case "Performance":
        return <Performance />;
      default:
        return <Dashboard onNavigate={navigateToPage} user={user} />;
    }
  };

  if (loading) {
    return <p>Checking login session...</p>;
  }

  if (!user) {
    return <Login onLogin={setUser} />;
  }

  return (
    <div className="app">
      <SideBar
        activePage={activePage}
        onNavigate={navigateToPage}
      />
      <main className="main-content">
        {renderPage()}
      </main>
    </div>
  );
}

export default App;
