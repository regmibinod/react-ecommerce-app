import { Navigate } from "react-router-dom";

import { useCustomerAuth } from "../context/CustomerAuthContext";

// Protect pages that should only be accessible to Customer users.
function CustomerProtectedRoute({ children }) {
  const {
    isCustomerAuthenticated,
    customerUser,
  } = useCustomerAuth();

  // Redirect visitors who are not logged in.
  if (!isCustomerAuthenticated) {
    return <Navigate to="/customer/login" replace />;
  }

  // Make sure the authenticated account has the Customer role.
  if (!customerUser?.roles?.includes("Customer")) {
    return <Navigate to="/customer/login" replace />;
  }

  // Allow authenticated Customers to access the requested page.
  return children;
}

export default CustomerProtectedRoute;