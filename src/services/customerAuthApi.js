import axios from "axios";

// Read the backend API URL from environment variables.
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5252/api";

// Create a separate Axios instance for customer authentication
// and customer-related API requests.
const customerAuthApi = axios.create({
  baseURL: API_BASE_URL,
});

// Automatically attach the Customer JWT token to API requests.
customerAuthApi.interceptors.request.use(
  (config) => {
    // Retrieve the Customer token from localStorage.
    const token = localStorage.getItem("customerToken");

    // Attach the token when a customer is logged in.
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Register a new customer account.
export const registerCustomer = async (customerData) => {
  const response = await customerAuthApi.post(
    "/Auth/register",
    customerData
  );

  return response.data;
};

// Authenticate an existing customer.
export const loginCustomer = async (loginData) => {
  const response = await customerAuthApi.post(
    "/Auth/customer-login",
    loginData
  );

  return response.data;
};

export default customerAuthApi;