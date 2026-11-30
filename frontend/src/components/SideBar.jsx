
import React from "react";

function SideBar({ activePage, onNavigate }) {
  const menuItems = [
    "Dashboard",
    "Accounts",
    "Transactions",
    "Audit Logs",
    "Failed Transactions",
    "Performance",
  ];

  return (
    <div className="sidebar">
      <h2>BankEngine</h2>

      <ul>
        {menuItems.map((item) => (
          <li
            key={item}
            className={activePage === item ? "active" : ""}
            onClick={() => {
            console.log("Clicked:", item);
            onNavigate(item);
          }}
          >
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default SideBar;
