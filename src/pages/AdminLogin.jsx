import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import "../styles/adminlogin.css";

function AdminLogin() {
  const navigate = useNavigate();

  // Get the login function from AuthContext.
  const { login } = useAuth();

  // Store the email and password entered by the Admin.
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Manage loading and error states.
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Handle Admin login.
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      // Authenticate using the backend API.
      await login(email, password);

      // Redirect successfully authenticated Admin users.
      navigate("/admin", { replace: true });
    } catch (err) {
      // Display a friendly authentication error.
      if (err.response?.status === 401) {
        setError("Invalid email or password.");
      } else if (err.response?.status === 403) {
        setError("Your account does not have Admin access.");
      } else {
        setError(
          err.response?.data?.message ||
          "Login failed. Please check your connection and try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="admin-login-page">
      <div className="admin-login-card">

        {/* Login heading */}
        <div className="admin-login-header">
          <h1>Admin Login</h1>

          <p>
            Sign in to manage your BinodShopZone store.
          </p>
        </div>

        {/* Login form */}
        <form onSubmit={handleSubmit}>

          {/* Email field */}
          <div className="admin-login-field">
            <label htmlFor="admin-email">
              Email Address
            </label>

            <input
              id="admin-email"
              type="email"
              placeholder="Enter your admin email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="username"
              required
            />
          </div>

          {/* Password field */}
          <div className="admin-login-field">
            <label htmlFor="admin-password">
              Password
            </label>

            <input
              id="admin-password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          {/* Authentication error */}
          {error && (
            <div className="admin-login-error" role="alert">
              {error}
            </div>
          )}

          {/* Submit button */}
          <button
            type="submit"
            className="admin-login-button"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        {/* Return to storefront */}
        <div className="admin-login-footer">
          <Link to="/">
            ← Back to Store
          </Link>
        </div>

      </div>
    </main>
  );
}

export default AdminLogin;