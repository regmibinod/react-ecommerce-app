import { useState } from "react";
import { Link } from "react-router-dom";

import { registerCustomer } from "../services/customerAuthApi";
import "../styles/adminlogin.css";

function CustomerRegister() {
  // Store customer registration form values.
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  // Control password visibility.
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Manage loading, error and success states.
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Update form values when the customer types.
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  // Handle customer registration.
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    // Validate full name.
    if (formData.fullName.trim().length < 2) {
      setError("Full name must contain at least 2 characters.");
      return;
    }

    // Validate email.
    if (!formData.email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    // Validate password length.
    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    // Check password confirmation.
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      // Send registration details to the backend.
      await registerCustomer({
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        password: formData.password,
        confirmPassword: formData.confirmPassword,
      });

      // Display successful registration message.
      setSuccess(
        "Your account has been created successfully! You can now log in."
      );

      // Clear the registration form.
      setFormData({
        fullName: "",
        email: "",
        password: "",
        confirmPassword: "",
      });

    } catch (err) {
      console.error("Customer registration error:", err);

      // Handle duplicate email errors.
      if (err.response?.status === 400) {
        const serverErrors = err.response?.data?.errors;

        if (serverErrors?.length) {
          setError(serverErrors.join(" "));
        } else {
          setError(
            err.response?.data?.message ||
            "Registration failed. Please check your details."
          );
        }
      } else {
        setError(
          err.response?.data?.message ||
          "Registration failed. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="admin-login-page">
      <div className="admin-login-card">

        {/* Registration heading */}
        <div className="admin-login-header">
          <h1>Create Account</h1>

          <p>
            Join BinodShopZone and start shopping today.
          </p>
        </div>

        {/* Customer registration form */}
        <form onSubmit={handleSubmit}>

          {/* Full name */}
          <div className="admin-login-field">
            <label htmlFor="customer-fullname">
              Full Name
            </label>

            <input
              id="customer-fullname"
              type="text"
              name="fullName"
              placeholder="Enter your full name"
              value={formData.fullName}
              onChange={handleChange}
              autoComplete="name"
              maxLength={100}
              required
            />
          </div>

          {/* Email address */}
          <div className="admin-login-field">
            <label htmlFor="customer-email">
              Email Address
            </label>

            <input
              id="customer-email"
              type="email"
              name="email"
              placeholder="Enter your email address"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>

          {/* Password */}
          <div className="admin-login-field">
            <label htmlFor="customer-password">
              Password
            </label>

            <div style={{ position: "relative" }}>
              <input
                id="customer-password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
                minLength={8}
                required
                style={{ paddingRight: "75px" }}
              />

              <button
                type="button"
                onClick={() => setShowPassword((previous) => !previous)}
                aria-label={showPassword ? "Hide password" : "Show password"}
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

            <small>
              Use at least 8 characters.
            </small>
          </div>

          {/* Confirm password */}
          <div className="admin-login-field">
            <label htmlFor="customer-confirm-password">
              Confirm Password
            </label>

            <div style={{ position: "relative" }}>
              <input
                id="customer-confirm-password"
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
                required
                style={{ paddingRight: "75px" }}
              />

              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword((previous) => !previous)
                }
                aria-label={
                  showConfirmPassword
                    ? "Hide confirm password"
                    : "Show confirm password"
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
                {showConfirmPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {/* Registration error */}
          {error && (
            <div className="admin-login-error" role="alert">
              {error}
            </div>
          )}

          {/* Registration success */}
          {success && (
            <div
              role="status"
              style={{
                padding: "12px",
                marginBottom: "15px",
                borderRadius: "6px",
                backgroundColor: "#e8f7ed",
                color: "#176b35",
                fontSize: "14px",
              }}
            >
              {success}
            </div>
          )}

          {/* Submit button */}
          <button
            type="submit"
            className="admin-login-button"
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        {/* Customer login link */}
        <div className="admin-login-footer">
          <p>
            Already have an account?
          </p>

          <Link to="/customer/login">
            Sign In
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

export default CustomerRegister;