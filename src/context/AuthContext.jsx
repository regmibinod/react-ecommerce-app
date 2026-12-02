import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../services/api";

// Create the authentication context.
const AuthContext = createContext(null);

// Remove all saved authentication information.
const clearStoredAuth = () => {
  localStorage.removeItem("adminToken");
  localStorage.removeItem("adminUser");
  localStorage.removeItem("adminTokenExpiresAt");
};

// Provide authentication information to the entire application.
export function AuthProvider({ children }) {

  // Restore the saved token.
  const [token, setToken] = useState(
    () => localStorage.getItem("adminToken")
  );

  // Restore the saved Admin information.
  const [adminUser, setAdminUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("adminUser");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  // Restore the token expiration time.
  const [expiresAt, setExpiresAt] = useState(
    () => localStorage.getItem("adminTokenExpiresAt")
  );

  // Check whether the saved token is still valid.
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    const savedToken = localStorage.getItem("adminToken");
    const expiry = localStorage.getItem("adminTokenExpiresAt");

    if (!savedToken || !expiry) {
      clearStoredAuth();
      return false;
    }

    if (new Date(expiry).getTime() <= Date.now()) {
      clearStoredAuth();
      return false;
    }

    return true;
  });

  // Automatically log out when the JWT expires.
  useEffect(() => {
    if (!token || !expiresAt || !isAuthenticated) {
      return;
    }

    const expiryTime = new Date(expiresAt).getTime();
    const remainingTime = expiryTime - Date.now();

    if (remainingTime <= 0) {
      logout();
      return;
    }

    const expiryTimer = setTimeout(() => {
      logout();
    }, remainingTime);

    return () => clearTimeout(expiryTimer);
  }, [token, expiresAt, isAuthenticated]);

  // Listen for authentication failures returned by the backend.
  useEffect(() => {
    const handleSessionExpired = () => {
      logout();
    };

    window.addEventListener(
      "admin-session-expired",
      handleSessionExpired
    );

    // Remove the event listener when the provider unmounts.
    return () => {
      window.removeEventListener(
        "admin-session-expired",
        handleSessionExpired
      );
    };
  }, []);

  // Log in an Admin using the backend authentication API.
  const login = async (email, password) => {
    const response = await api.post("/Auth/login", {
      email,
      password,
    });

    const data = response.data;

    // Confirm that the account has the Admin role.
    if (!data.roles?.includes("Admin")) {
      throw new Error(
        "You are not authorised to access the Admin Dashboard."
      );
    }

    // Save authentication information.
    localStorage.setItem("adminToken", data.token);

    localStorage.setItem(
      "adminUser",
      JSON.stringify({
        email: data.email,
        fullName: data.fullName,
        roles: data.roles,
      })
    );

    localStorage.setItem(
      "adminTokenExpiresAt",
      data.expiresAt
    );

    // Update React authentication state.
    setToken(data.token);

    setAdminUser({
      email: data.email,
      fullName: data.fullName,
      roles: data.roles,
    });

    setExpiresAt(data.expiresAt);
    setIsAuthenticated(true);

    return data;
  };

  // Log out the Admin and clear authentication information.
  const logout = () => {
    clearStoredAuth();

    setToken(null);
    setAdminUser(null);
    setExpiresAt(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        adminUser,
        expiresAt,
        isAuthenticated,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook for accessing authentication information.
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside an AuthProvider."
    );
  }

  return context;
}