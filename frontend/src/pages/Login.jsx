import React, { useState } from "react";

function Login({ onLogin }) {
  const [contact, setContact] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await fetch(
        "http://localhost:8080/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ contact, password }),
        }
      );

      if (!response.ok) {
        setError("Invalid contact or password");
        return;
      }

      const user = await response.json();
      onLogin(user);

    } catch (err) {
      setError("Unable to connect to server");
    }
  };

  return (
    <div className="login-container">
      <h1>Banking System</h1>
      <h2>Login</h2>

      <form onSubmit={handleLogin}>
        <input
          type="email"
          placeholder="Email / Contact"
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit">Login</button>

        {error && <p className="error-message">{error}</p>}
      </form>
    </div>
  );
}

export default Login;
