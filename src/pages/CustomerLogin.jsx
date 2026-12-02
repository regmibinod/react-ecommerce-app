import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useCustomerAuth } from "../context/CustomerAuthContext";
import "../styles/adminlogin.css";

function CustomerLogin() {
  const navigate = useNavigate();

  // Get the customer login function from CustomerAuthContext.
  const { customerLogin } = useCustomerAuth();

  // Store login form values.
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Control password visibility.
  const [showPassword, setShowPassword] = useState(false);

  // Manage loading and error states.
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Handle customer login.
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    try {
      setLoading(true);

      // Authenticate the customer and save their session.
      await customerLogin(email.trim(), password);

      // Redirect the customer to the homepage.
      navigate("/", { replace: true });

    } catch (err) {
      console.error("Customer login error:", err);

      if (err.response?.status === 401) {
        setError("Invalid email address or password.");
      } else if (err.response?.status === 403) {
        setError("This account does not have Customer access.");
      } else {
        setError(
          err.response?.data?.message ||
          err.message ||
          "Login failed. Please try again."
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
          <h1>Customer Login</h1>

          <p>
            Welcome back! Sign in to your BinodShopZone account.
          </p>
        </div>

        {/* Customer login form */}
        <form onSubmit={handleSubmit}>

          {/* Email address */}
          <div className="admin-login-field">
            <label htmlFor="customer-login-email">
              Email Address
            </label>

            <input
              id="customer-login-email"
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError("");
              }}
              autoComplete="email"
              required
            />
          </div>

          {/* Password */}
          <div className="admin-login-field">
            <label htmlFor="customer-login-password">
              Password
            </label>

            <div style={{ position: "relative" }}>
              <input
                id="customer-login-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setError("");
                }}
                autoComplete="current-password"
                required
                style={{ paddingRight: "75px" }}
              />

              {/* Show or hide password */}
              <button
                type="button"
                onClick={() =>
                  setShowPassword((previous) => !previous)
                }
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
                style={{
                  position: "absolute",
                  right: "10px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  border: "none",
                  background: "transparent",
                  cursor: "pointer",
                  fontSize: "13px",
                }}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {/* Login error */}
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
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        {/* Registration and store links */}
        <div className="admin-login-footer">
          <p>
            Don't have an account?
          </p>

          <Link to="/customer/register">
            Create an Account
          </Link>

          <br />

          <Link to="/">
            ← Back to Store
          </Link>
        </div>

      </div>
    </main>
  );
}

export default CustomerLogin;