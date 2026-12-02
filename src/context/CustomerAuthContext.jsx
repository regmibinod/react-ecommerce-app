import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { loginCustomer } from "../services/customerAuthApi";

// Create the Customer Authentication Context.
const CustomerAuthContext = createContext(null);

// Local storage keys for customer authentication.
const CUSTOMER_TOKEN_KEY = "customerToken";
const CUSTOMER_USER_KEY = "customerUser";
const CUSTOMER_EXPIRY_KEY = "customerExpiresAt";

// Customer Authentication Provider.
export function CustomerAuthProvider({ children }) {
  // Restore the customer token from localStorage.
  const [customerToken, setCustomerToken] = useState(() =>
    localStorage.getItem(CUSTOMER_TOKEN_KEY)
  );

  // Restore customer information from localStorage.
  const [customerUser, setCustomerUser] = useState(() => {
    try {
      const storedUser = localStorage.getItem(CUSTOMER_USER_KEY);
      return storedUser ? JSON.parse(storedUser) : null;
    } catch {
      return null;
    }
  });

  // Restore the token expiry time.
  const [customerExpiresAt, setCustomerExpiresAt] = useState(() =>
    localStorage.getItem(CUSTOMER_EXPIRY_KEY)
  );

  // Check whether the customer has a valid login session.
  const isCustomerAuthenticated = Boolean(
    customerToken &&
    customerUser &&
    customerExpiresAt &&
    new Date(customerExpiresAt).getTime() > Date.now()
  );

  // Remove customer authentication information.
  const logoutCustomer = () => {
    localStorage.removeItem(CUSTOMER_TOKEN_KEY);
    localStorage.removeItem(CUSTOMER_USER_KEY);
    localStorage.removeItem(CUSTOMER_EXPIRY_KEY);

    setCustomerToken(null);
    setCustomerUser(null);
    setCustomerExpiresAt(null);
  };

  // Handle customer login.
  const customerLogin = async (email, password) => {
    const response = await loginCustomer({
      email,
      password,
    });

    // Support both camelCase and PascalCase API responses.
    const token = response.token || response.Token;
    const expiresAt = response.expiresAt || response.ExpiresAt;

    const user = {
      email: response.email || response.Email,
      fullName: response.fullName || response.FullName,
      roles: response.roles || response.Roles || [],
    };

    // Make sure the backend returned a valid token.
    if (!token || !expiresAt) {
      throw new Error("Invalid authentication response from the server.");
    }

    // Verify that the account has the Customer role.
    if (!user.roles.includes("Customer")) {
      throw new Error("This account does not have Customer access.");
    }

    // Save the customer session.
    localStorage.setItem(CUSTOMER_TOKEN_KEY, token);
    localStorage.setItem(CUSTOMER_USER_KEY, JSON.stringify(user));
    localStorage.setItem(CUSTOMER_EXPIRY_KEY, expiresAt);

    // Update React authentication state.
    setCustomerToken(token);
    setCustomerUser(user);
    setCustomerExpiresAt(expiresAt);

    return response;
  };

  // Automatically log out when the JWT expires.
  useEffect(() => {
    if (!customerToken || !customerExpiresAt) {
      return;
    }

    const expiryTime = new Date(customerExpiresAt).getTime();
    const remainingTime = expiryTime - Date.now();

    if (remainingTime <= 0) {
      logoutCustomer();
      return;
    }

    const timeout = setTimeout(() => {
      logoutCustomer();
    }, remainingTime);

    return () => clearTimeout(timeout);
  }, [customerToken, customerExpiresAt]);

  // Remove incomplete or expired sessions when the app starts.
  useEffect(() => {
    if (
      customerToken &&
      (!customerUser ||
        !customerExpiresAt ||
        new Date(customerExpiresAt).getTime() <= Date.now())
    ) {
      logoutCustomer();
    }
  }, []);

  // Share authentication information with the application.
  const value = {
    customerToken,
    customerUser,
    customerExpiresAt,
    isCustomerAuthenticated,
    customerLogin,
    logoutCustomer,
  };

  return (
    <CustomerAuthContext.Provider value={value}>
      {children}
    </CustomerAuthContext.Provider>
  );
}

// Custom hook for accessing customer authentication.
export function useCustomerAuth() {
  const context = useContext(CustomerAuthContext);

  if (!context) {
    throw new Error(
      "useCustomerAuth must be used inside CustomerAuthProvider."
    );
  }

  return context;
}