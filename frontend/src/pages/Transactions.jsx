
// import React, { useEffect, useState } from "react";

// function Transactions() {
//   const [transactions, setTransactions] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     const fetchTransactions = async () => {
//       try {
//         const response = await fetch(
//           "http://localhost:8080/api/transactions"
//         );

//         if (!response.ok) {
//           throw new Error("Failed to fetch transactions");
//         }

//         const data = await response.json();
//         setTransactions(data);
//       } catch (err) {
//         setError(err.message);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchTransactions();
//   }, []);

//   const formatAmount = (amount) =>
//     Number(amount).toLocaleString("en-IN", {
//       style: "currency",
//       currency: "INR",
//       maximumFractionDigits: 2,
//     });

//   if (loading) return <h2>Loading transactions...</h2>;

//   if (error) {
//     return <h2 style={{ color: "red" }}>{error}</h2>;
//   }

//   return (
//     <div className="transactions-page">
//       <div className="dashboard-header">
//         <h1>Transaction Management</h1>
//         <p>Monitor all banking transactions and their statuses.</p>
//       </div>

//       <div className="simulation-results">
//         <div className="result-cards">
//           <div className="result-card">
//             <h3>Total Transactions</h3>
//             <p>{transactions.length}</p>
//           </div>

//           <div className="result-card">
//             <h3>Successful</h3>
//             <p>
//               {transactions.filter(
//                 (t) => t.status === "SUCCESS"
//               ).length}
//             </p>
//           </div>

//           <div className="result-card">
//             <h3>Failed</h3>
//             <p>
//               {transactions.filter(
//                 (t) => t.status === "FAILED"
//               ).length}
//             </p>
//           </div>
//         </div>
//       </div>

//       <div className="benchmark-section">
//         <h2>Transaction History</h2>

//         <div className="table-container">
//           <table className="benchmark-table">
//             <thead>
//               <tr>
//                 <th>Transaction ID</th>
//                 <th>Type</th>
//                 <th>Amount</th>
//                 <th>Source Account</th>
//                 <th>Destination Account</th>
//                 <th>Status</th>
//               </tr>
//             </thead>

//             <tbody>
//               {transactions.slice(0,100).map((transaction) => (
//                 <tr key={transaction.transactionId}>
//                   <td>{transaction.transactionId}</td>
//                   <td>{transaction.type}</td>
//                   <td>{formatAmount(transaction.amount)}</td>
//                   <td>{transaction.sourceAccount ?? "-"}</td>
//                   <td>{transaction.destinationAccount ?? "-"}</td>
//                   <td>{transaction.status}</td>
//                 </tr>
//               ))}

//               {transactions.length === 0 && (
//                 <tr>
//                   <td colSpan="6">No transactions found.</td>
//                 </tr>
//               )}
//             </tbody>
//           </table>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default Transactions;

// import React from "react";

// function Transactions() {
//   return (
//     <div style={{ color: "black", padding: "30px" }}>
//       <h1>Transactions Page Test</h1>
//       <p>If you can see this, the page is rendering.</p>
//     </div>
//   );
// }

// export default Transactions;


import React, { useEffect, useState } from "react";

function Transactions() {
  const [message, setMessage] = useState("Fetching data...");

  useEffect(() => {
    fetch("http://localhost:8080/api/transactions")
      .then((response) => response.json())
      .then((data) => {
        setMessage(`Fetched ${data.length} transactions successfully.`);
      })
      .catch((error) => {
        setMessage(`Error: ${error.message}`);
      });
  }, []);

  return (
    <div style={{ color: "black", padding: "30px" }}>
      <h1>Transaction Fetch Test</h1>
      <p>{message}</p>
    </div>
  );
}

export default Transactions;