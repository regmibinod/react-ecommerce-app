import axios from "axios";

// Read the backend API URL from the environment variables.
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5252/api";

// Create a reusable Axios instance for BinodShopZone.
const api = axios.create({
  baseURL: API_BASE_URL,
});

// Automatically attach the Admin JWT token to API requests.
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("adminToken");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Handle authentication failures returned by the backend.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;

    // Check whether this request was for Admin login.
    const isLoginRequest = error.config?.url
      ?.toLowerCase()
      .includes("/auth/login");

    // An invalid or expired token requires a new login.
    if (status === 401 && !isLoginRequest) {
      // Notify AuthContext that the Admin session is invalid.
      window.dispatchEvent(
        new Event("admin-session-expired")
      );
    }

    return Promise.reject(error);
  }
);

export default api;