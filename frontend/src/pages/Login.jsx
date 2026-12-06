
import React, { useState } from "react";
import "./Login.css";

function Login({ onLogin }) {
  const [contact, setContact] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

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
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">

      <div className="login-left">
        <div className="brand">
          <div className="brand-icon">F</div>
          <span>Finora</span>
        </div>

        <div className="welcome-content">
          <span className="welcome-tag">SMART BANKING. SECURE FUTURE.</span>

          <h1>
            Banking made
            <br />
            <span>simpler.</span>
          </h1>

          <p>
            Experience secure, seamless and reliable banking.
            Manage your accounts and transactions from one place.
          </p>

          <div className="feature-list">
            <div>✓ &nbsp; Secure transactions</div>
            <div>✓ &nbsp; Real-time account management</div>
            <div>✓ &nbsp; Complete transaction history</div>
          </div>
        </div>

        <div className="left-footer">
          © 2026 Finora. All rights reserved.
        </div>
      </div>

      <div className="login-right">
        <div className="login-card">

          <div className="mobile-brand">
            <div className="brand-icon">F</div>
            <span>Finora</span>
          </div>

          <div className="login-heading">
            <span className="login-label">WELCOME BACK</span>
            <h2>Sign in to your account</h2>
            <p>Enter your credentials to access your dashboard.</p>
          </div>

          <form onSubmit={handleLogin}>

            <div className="form-group">
              <label>Email Address</label>
              <div className="input-wrapper">
                <span className="input-icon">✉</span>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Password</label>
              <div className="input-wrapper">
                <span className="input-icon">▣</span>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {error && (
              <div className="login-error">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In"}
              {!loading && <span> →</span>}
            </button>

          </form>

          <div className="login-security">
            <span>🔒</span>
            Your account is protected with secure authentication.
          </div>

        </div>
      </div>

    </div>
  );
}

export default Login;
