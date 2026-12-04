import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import "../styles/orderhistory.css";

import { getMyOrders } from "../services/orderApi";
import { useCustomerAuth } from "../context/CustomerAuthContext";

function OrderHistory() {
  // Check whether a customer is authenticated.
  const { isCustomerAuthenticated } = useCustomerAuth();

  // Store orders retrieved from the backend.
  const [orders, setOrders] = useState([]);

  // Track loading and error states.
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Used to trigger another API request when the customer retries.
  const [retryCount, setRetryCount] = useState(0);

  // Retrieve only the logged-in customer's orders.
  useEffect(() => {
    let isActive = true;

    const fetchOrders = async () => {
      // Do not request customer orders if the user is not logged in.
      if (!isCustomerAuthenticated) {
        setOrders([]);
        setError("");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError("");

        // The Customer API automatically attaches the Customer JWT.
        const data = await getMyOrders();

        // Update state only if the component is still mounted.
        if (isActive) {
          setOrders(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        console.error("Unable to retrieve customer orders:", error);

        if (isActive) {
          setError(
            error.response?.data?.message ||
              error.response?.data?.title ||
              "Unable to load your orders. Please try again."
          );
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    fetchOrders();

    // Prevent state updates after the component unmounts.
    return () => {
      isActive = false;
    };
  }, [isCustomerAuthenticated, retryCount]);

  // Retry loading orders without refreshing the entire website.
  const handleRetry = () => {
    setRetryCount((previousCount) => previousCount + 1);
  };

  // Format currency using New Zealand dollars.
  const formatPrice = (price) => {
    return new Intl.NumberFormat("en-NZ", {
      style: "currency",
      currency: "NZD",
    }).format(Number(price || 0));
  };

  // Display a friendly date and safely handle invalid dates.
  const formatDate = (date) => {
    if (!date) {
      return "Date unavailable";
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleDateString("en-NZ", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  // Return a CSS class based on the order status.
  const getStatusClass = (status) => {
    switch (status?.toLowerCase()) {
      case "processing":
        return "status-processing";

      case "shipped":
        return "status-shipped";

      case "delivered":
        return "status-delivered";

      case "cancelled":
        return "status-cancelled";

      default:
        return "status-default";
    }
  };

  // Display a sign-in message for customers who are not authenticated.
  if (!isCustomerAuthenticated) {
    return (
      <div className="order-history">
        <div className="order-history-empty">
          <div className="order-empty-icon">🔐</div>

          <h1>Sign In to View Your Orders</h1>

          <p>
            Please sign in to your customer account to view
            your order history and track your purchases.
          </p>

          <Link
            to="/customer/login"
            className="order-history-button"
          >
            Customer Sign In
          </Link>
        </div>
      </div>
    );
  }

  // Display a loading message while retrieving orders.
  if (isLoading) {
    return (
      <div className="order-history">
        <div
          className="order-history-empty"
          role="status"
          aria-live="polite"
        >
          <h2>Loading your orders...</h2>

          <p>
            Please wait while we retrieve your order history.
          </p>
        </div>
      </div>
    );
  }

  // Display an error if the backend request fails.
  if (error) {
    return (
      <div className="order-history">
        <div className="order-history-empty">
          <h1>Unable to Load Orders</h1>

          <p role="alert">{error}</p>

          <button
            type="button"
            className="order-history-button"
            onClick={handleRetry}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Display a friendly empty state when no orders exist.
  if (orders.length === 0) {
    return (
      <div className="order-history">
        <div className="order-history-empty">
          <div className="order-empty-icon">📦</div>

          <h1>No Orders Yet</h1>

          <p>
            You haven't placed any orders yet.
            Start shopping to see your purchases here.
          </p>

          <Link
            to="/products"
            className="order-history-button"
          >
            Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="order-history">
      {/* Page heading */}
      <div className="order-history-header">
        <h1>My Orders</h1>

        <p>
          You have placed {orders.length}{" "}
          {orders.length === 1 ? "order" : "orders"}.
        </p>
      </div>

      {/* Display the authenticated customer's orders. */}
      <div className="order-history-list">
        {orders.map((order) => {
          const status = order.status || "Processing";

          // Ensure the order items are always treated as an array.
          const orderItems = Array.isArray(order.items)
            ? order.items
            : [];

          return (
            <article
              className="order-history-card"
              key={order.id}
            >
              {/* Order header */}
              <div className="order-card-header">
                <div>
                  <span className="order-card-label">
                    Order Number
                  </span>

                  <h2>#{order.id}</h2>
                </div>

                <span
                  className={`order-status ${getStatusClass(status)}`}
                >
                  {status}
                </span>
              </div>

              {/* Order information */}
              <div className="order-card-info">
                <div>
                  <span className="order-card-label">
                    Order Date
                  </span>

                  <p>{formatDate(order.orderDate)}</p>
                </div>

                <div>
                  <span className="order-card-label">
                    Products
                  </span>

                  <p>
                    {orderItems.length}{" "}
                    {orderItems.length === 1 ? "item" : "items"}
                  </p>
                </div>

                <div>
                  <span className="order-card-label">
                    Total Amount
                  </span>

                  <p className="order-card-total">
                    {formatPrice(order.total)}
                  </p>
                </div>
              </div>

              {/* Products included in this order */}
              <div className="order-products">
                <h3>Products Ordered</h3>

                {orderItems.length > 0 ? (
                  orderItems.map((item, index) => (
                    <div
                      className="order-product-item"
                      key={item.id || `${order.id}-${item.productId}-${index}`}
                    >
                      <img
                        src={
                          item.imageUrl ||
                          "/images/placeholder.png"
                        }
                        alt={item.productName || "Ordered product"}
                        loading="lazy"
                      />

                      <div className="order-product-info">
                        <p className="order-product-name">
                          {item.productName || "Product unavailable"}
                        </p>

                        <p>
                          Quantity: {item.quantity || 0}
                        </p>
                      </div>

                      <span className="order-product-price">
                        {formatPrice(item.lineTotal)}
                      </span>
                    </div>
                  ))
                ) : (
                  <p>No product information available.</p>
                )}
              </div>

              {/* Order details navigation */}
              <div className="order-card-footer">
                <Link
                  to={`/orders/${order.id}`}
                  className="order-details-button"
                >
                  View Order Details →
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      {/* Continue shopping */}
      <div className="order-history-actions">
        <Link
          to="/products"
          className="order-history-button"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}

export default OrderHistory;