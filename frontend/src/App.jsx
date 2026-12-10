
import React, { useEffect, useState } from "react";
import SideBar from "./components/SideBar";
import AdminDashboard from "./pages/AdminDashboard";
import CustomerDashboard from "./pages/CustomerDashboard";
import Deposit from "./pages/Deposit";
import Accounts from "./pages/Accounts";
import Transactions from "./pages/Transactions";
import MyTransactions from "./pages/MyTransactions";
import AuditLogs from "./pages/AuditLogs";
import FailedTransactions from "./pages/FailedTransactions";
import Performance from "./pages/Performance";
import MyAccounts from "./pages/MyAccounts";
import Withdraw from "./pages/Withdraw";
import Transfer from "./pages/Transfer";
import Login from "./pages/Login";
import "./App.css";

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activePage, setActivePage] = useState("Dashboard");

  // Admin browser Back/Forward navigation
  useEffect(() => {
    if (!user || user.role !== "ADMIN") return;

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
  }, [user]);

  // Check login session
  // Check login session
useEffect(() => {
  fetch("http://localhost:8080/api/auth/me", {
    credentials: "include",
  })
    .then(async (response) => {
      if (response.ok) {
        const loggedInUser = await response.json();

        setUser(loggedInUser);

       if (loggedInUser.role === "CUSTOMER") {
  const savedPage =
    window.history.state?.page ||
    sessionStorage.getItem("customerActivePage") ||
    "Dashboard";

  setActivePage(savedPage);

  if (!window.history.state?.page) {
    window.history.replaceState(
      { page: savedPage },
      "",
      window.location.pathname
    );
  }
}
      }
    })
    .catch((error) => console.error("Session check failed:", error))
    .finally(() => setLoading(false));
}, []);
// Customer browser Back/Forward navigation
// Customer browser Back/Forward navigation
useEffect(() => {
  if (!user || user.role !== "CUSTOMER") return;

  const handlePopState = (event) => {
    const page = event.state?.page || "Dashboard";

    setActivePage(page);
    sessionStorage.setItem("customerActivePage", page);
  };

  window.addEventListener("popstate", handlePopState);

  return () => {
    window.removeEventListener("popstate", handlePopState);
  };
}, [user]);
  // Admin navigation
  const navigateToPage = (page) => {
    window.history.pushState(
      { page: page },
      "",
      window.location.pathname
    );

    setActivePage(page);
  };

  // Customer navigation
  const navigateCustomerPage = (page) => {
  window.history.pushState(
    { page: page },
    "",
    window.location.pathname
  );

  sessionStorage.setItem("customerActivePage", page);
  setActivePage(page);
};

  // Admin pages
  const renderAdminPage = () => {
    switch (activePage) {
      case "Dashboard":
        return <AdminDashboard onNavigate={navigateToPage} user={user} />;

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
        return <AdminDashboard onNavigate={navigateToPage} user={user} />;
    }
  };

  // Customer pages
  const renderCustomerPage = () => {
  switch (activePage) {
    case "Dashboard":
      return (
        <CustomerDashboard
          user={user}
          onNavigate={navigateCustomerPage}
        />
      );
    case "Deposit":
      return <Deposit />;
    case "My Accounts":
      return <MyAccounts />;
    case "Withdraw":
      return <Withdraw />;
    case "Transfer":
    return <Transfer />;
    case "My Transactions":
  return <MyTransactions />;
    default:
      return (
        <div className="dashboard">
          <h1>{activePage}</h1>
          <p>This section will be implemented next.</p>
          <button onClick={() => setActivePage("Dashboard")}>
            Back to Dashboard
          </button>
        </div>
      );
  }
};

  if (loading) {
    return <p>Checking login session...</p>;
  }

  if (!user) {
    return <Login onLogin={setUser} />;
  }

  // Admin Dashboard
  if (user.role === "ADMIN") {
    return (
      <div className="app">
        <SideBar
          activePage={activePage}
          onNavigate={navigateToPage}
        />

        <main className="main-content">
          {renderAdminPage()}
        </main>
      </div>
    );
  }

  // Customer Dashboard
  return (
    <main className="main-content">
      {renderCustomerPage()}
    </main>
  );
}

export default App;
