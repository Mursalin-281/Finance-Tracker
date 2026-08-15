import { useState } from "react";
import Signup from "./Signup";

const API = "http://localhost:5000";

function Login({ onLogin }) {
  const [showSignup, setShowSignup] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");

    if (!email || !password) {
      setError("Please enter email and password");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Login failed");
        return;
      }

      if (data.token) {
        localStorage.setItem("token", data.token);
      }

      if (data.user) {
        localStorage.setItem(
          "user",
          JSON.stringify(data.user)
        );
      }

      if (onLogin) {
        onLogin();
      }
    } catch (error) {
      console.error(error);
      setError("Could not connect to backend");
    } finally {
      setLoading(false);
    }
  };

  if (showSignup) {
    return (
      <Signup
        onSignup={() => window.location.reload()}
        onLoginClick={() => setShowSignup(false)}
      />
    );
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <h1>Finance Tracker</h1>

        <p>Login to manage your finances</p>

        {error && (
          <div className="login-error">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <label>Email</label>

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label>Password</label>

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p style={{ marginTop: "20px", marginBottom: 0 }}>
          Don't have an account?{" "}

          <button
            type="button"
            onClick={() => setShowSignup(true)}
            style={{
              margin: 0,
              padding: 0,
              background: "none",
              color: "#5268e8",
              fontWeight: "700",
            }}
          >
            Sign Up
          </button>
        </p>
      </div>
    </div>
  );
}

export default Login;