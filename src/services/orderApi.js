import api from "./api";
import customerAuthApi from "./customerAuthApi";

// Send a new customer order to the ASP.NET Core backend.
// Uses the Customer API instance so a logged-in customer's
// JWT token is attached automatically.
// Guest checkout also works because authentication is optional.
export const createOrder = async (orderData) => {
  const response = await customerAuthApi.post("/Orders", orderData);

  return response.data;
};

// Admin: Retrieve all orders from the backend.
export const getOrders = async () => {
  const response = await api.get("/Orders");

  return response.data;
};

// Admin: Retrieve a specific order using its ID.
export const getOrderById = async (id) => {
  const response = await api.get(`/Orders/${id}`);

  return response.data;
};

// Customer: Retrieve orders belonging to the logged-in customer.
export const getMyOrders = async () => {
  const response = await customerAuthApi.get("/Orders/my-orders");

  return response.data;
};

// Customer: Retrieve an individual order belonging to the logged-in customer.
export const getMyOrderById = async (id) => {
  const response = await customerAuthApi.get(`/Orders/my-orders/${id}`);

  return response.data;
};

// Customer: Cancel their own Processing order.
// The Customer JWT token is attached automatically.
export const cancelMyOrder = async (id) => {
  const response = await customerAuthApi.put(
    `/Orders/my-orders/${id}/cancel`
  );

  return response.data;
};

// Admin: Update an order's status through the backend.
export const updateOrderStatus = async (id, status) => {
  const response = await api.put(`/Orders/${id}/status`, {
    status,
  });

  return response.data;
};