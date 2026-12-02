import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Protect pages that should only be accessible to Admin users.
function ProtectedRoute({ children }) {
  const { isAuthenticated, adminUser } = useAuth();

  // Redirect visitors who are not logged in.
  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  // Make sure the authenticated account has the Admin role.
  if (!adminUser?.roles?.includes("Admin")) {
    return <Navigate to="/admin/login" replace />;
  }

  // Allow authenticated Admin users to access the requested page.
  return children;
}

export default ProtectedRoute;