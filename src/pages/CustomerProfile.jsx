import { useNavigate } from "react-router-dom";

import { useCustomerAuth } from "../context/CustomerAuthContext";

import "../styles/customerprofile.css";

function CustomerProfile() {
  const navigate = useNavigate();

  // Get customer information and logout function.
  const {
    customerUser,
    customerExpiresAt,
    logoutCustomer,
  } = useCustomerAuth();

  // Format the session expiry date.
  const formattedExpiry = customerExpiresAt
    ? new Date(customerExpiresAt).toLocaleString()
    : "Not available";

  // Handle customer logout.
  const handleLogout = () => {
    logoutCustomer();
    navigate("/", { replace: true });
  };

  return (
    <main className="customer-profile-page">
      <div className="customer-profile-card">

        {/* Profile heading */}
        <div className="customer-profile-header">
          <div className="customer-profile-avatar">
            {customerUser?.fullName?.charAt(0).toUpperCase() || "C"}
          </div>

          <h1>My Account</h1>

          <p>Manage and view your account information.</p>
        </div>

        {/* Customer information */}
        <div className="customer-profile-details">

          <div className="customer-profile-item">
            <span>Full Name</span>
            <strong>
              {customerUser?.fullName || "Not available"}
            </strong>
          </div>

          <div className="customer-profile-item">
            <span>Email Address</span>
            <strong>
              {customerUser?.email || "Not available"}
            </strong>
          </div>

          <div className="customer-profile-item">
            <span>Account Role</span>
            <strong>Customer</strong>
          </div>

          <div className="customer-profile-item">
            <span>Account Status</span>
            <strong className="customer-profile-status">
              Active
            </strong>
          </div>

          <div className="customer-profile-item">
            <span>Session Expires</span>
            <strong>{formattedExpiry}</strong>
          </div>

        </div>

        {/* Profile actions */}
        <div className="customer-profile-actions">
          <button
            type="button"
            className="customer-profile-logout"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>

      </div>
    </main>
  );
}

export default CustomerProfile;