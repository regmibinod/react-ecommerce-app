import {
  getStoredProducts,
  saveStoredProducts,
} from "./productStorage";

// Retrieve all previously saved orders from LocalStorage.
export const getOrders = () => {
  try {
    const savedOrders = localStorage.getItem("orders");

    return savedOrders ? JSON.parse(savedOrders) : [];
  } catch (error) {
    console.error("Failed to retrieve orders:", error);
    return [];
  }
};

// Save a new order and deduct the purchased quantities from product stock.
export const saveOrder = (newOrder) => {
  // Retrieve the current product catalogue and order history.
  const previousProducts = getStoredProducts();
  const previousOrders = getOrders();

  // Validate stock availability before making any changes.
  for (const item of newOrder.items) {
    const product = previousProducts.find(
      (product) => String(product.id) === String(item.id),
    );

    // Prevent purchasing products that no longer exist.
    if (!product) {
      throw new Error(`${item.title} is no longer available.`);
    }

    const availableStock = product.stock ?? 10;

    // Prevent orders that exceed available inventory.
    if (item.quantity > availableStock) {
      throw new Error(
        `Insufficient stock for ${item.title}. Only ${availableStock} available.`,
      );
    }

    if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
      throw new Error(`Invalid quantity for ${item.title}.`);
    }
  }

  // Calculate the remaining stock after the purchase.
  const updatedProducts = previousProducts.map((product) => {
    const orderedItem = newOrder.items.find(
      (item) => String(item.id) === String(product.id),
    );

    if (!orderedItem) {
      return product;
    }

    return {
      ...product,
      stock: (product.stock ?? 10) - orderedItem.quantity,
    };
  });

  // Prepare the updated order history.
  const updatedOrders = [...previousOrders, newOrder];

  try {
    // Save the reduced inventory first.
    saveStoredProducts(updatedProducts);

    // Save the new order.
    localStorage.setItem("orders", JSON.stringify(updatedOrders));

    return updatedOrders;
  } catch (error) {
    // Restore the previous inventory if saving the order fails.
    saveStoredProducts(previousProducts);

    console.error("Failed to save order:", error);

    throw new Error("Unable to place your order. Please try again.");
  }
};

// Update the status of an existing order.
export const updateOrderStatus = (orderID, newStatus) => {
  try {
    const validStatuses = [
      "Processing",
      "Shipped",
      "Delivered",
      "Cancelled",
    ];

    // Prevent invalid status values.
    if (!validStatuses.includes(newStatus)) {
      throw new Error("Invalid order status.");
    }

    const orders = getOrders();

    // Find the requested order.
    const existingOrder = orders.find((order) => order.id === orderID);

    if (!existingOrder) {
      throw new Error("Order not found.");
    }

    // Define permitted order status transitions.
    const allowedTransitions = {
      Processing: ["Shipped", "Cancelled"],
      Shipped: ["Delivered"],
      Delivered: [],
      Cancelled: [],
    };

    // Prevent invalid status transitions.
    if (
      existingOrder.status !== newStatus &&
      !allowedTransitions[existingOrder.status]?.includes(newStatus)
    ) {
      throw new Error(
        `Cannot change status from ${existingOrder.status} to ${newStatus}.`,
      );
    }

    // Update only the matching order.
    const updatedOrders = orders.map((order) =>
      order.id === orderID ? { ...order, status: newStatus } : order,
    );

    // Save updated orders to LocalStorage.
    localStorage.setItem("orders", JSON.stringify(updatedOrders));

    return updatedOrders;
  } catch (error) {
    console.error("Failed to update order status:", error);
    throw error;
  }
};