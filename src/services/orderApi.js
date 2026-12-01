import api from "./api";

// Send a new customer order to the ASP.NET Core backend.
export const createOrder = async (orderData) => {
  const response = await api.post("/Orders", orderData);

  return response.data;
};

// Retrieve all orders from the backend.
export const getOrders = async () => {
  const response = await api.get("/Orders");

  return response.data;
};

// Retrieve a specific order using its ID.
export const getOrderById = async (id) => {
  const response = await api.get(`/Orders/${id}`);

  return response.data;
};

// Update an order's status through the backend.
export const updateOrderStatus = async (id, status) => {
  const response = await api.put(`/Orders/${id}/status`, {
    status,
  });

  return response.data;
};