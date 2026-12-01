import axios from "axios";

// Read the backend API URL from the environment variables.
// Use the local backend URL during development if no variable is configured.
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5252/api";

// Create a reusable Axios instance for BinodShopZone.
const api = axios.create({
  baseURL: API_BASE_URL,

  headers: {
    "Content-Type": "application/json",
  },
});

export default api;