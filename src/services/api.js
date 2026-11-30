import axios from "axios";

// Configure a reusable Axios instance for BinodShopZone's backend.
const api = axios.create({
  baseURL: "http://localhost:5252/api",
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;