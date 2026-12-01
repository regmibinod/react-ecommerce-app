import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";

import "../styles/orderdetails.css";

import {
  getOrderById,
  updateOrderStatus,
} from "../services/orderApi";

function OrderDetails() {
  // Retrieve the order ID from the URL.
  const { id } = useParams();

  // Store the order retrieved from the backend.
  const [order, setOrder] = useState(null);

  // Track the selected order status.
  const [selectedStatus, setSelectedStatus] = useState("Processing");

  // Track loading and error states.
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Prevent multiple status updates at the same time.
  const [updating, setUpdating] = useState(false);

  // Retrieve the order from the ASP.NET Core backend.
  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        setError("");

        const orderData = await getOrderById(Number(id));

        setOrder(orderData);
        setSelectedStatus(orderData.status);
      } catch (error) {
        setError(
          error.response?.data?.message ||
            "Unable to retrieve this order. Please try again.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id]);

  // Format prices consistently using New Zealand dollars.
  const formatPrice = (price) =>
    new Intl.NumberFormat("en-NZ", {
      style: "currency",
      currency: "NZD",
    }).format(Number(price) || 0);

  // Update the order status through the backend.
  const handleStatusUpdate = async () => {
    if (!order || selectedStatus === order.status || updating) return;

    try {
      setUpdating(true);

      // Send the new status to the backend.
      const updatedOrder = await updateOrderStatus(
        order.id,
        selectedStatus,
      );

      // Update React state using the backend response.
      setOrder(updatedOrder);
      setSelectedStatus(updatedOrder.status);

      alert("Order status updated successfully!");
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Unable to update the order status.",
      );

      // Restore the previous status if the request fails.
      setSelectedStatus(order.status);
    } finally {
      setUpdating(false);
    }
  };

  // Allow customers to cancel orders that are still Processing.
  const handleCancelOrder = async () => {
    if (!order || order.status !== "Processing" || updating) {
      return;
    }

    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this order?",
    );

    if (!confirmCancel) return;

    try {
      setUpdating(true);

      // Cancel the order through the backend.
      const updatedOrder = await updateOrderStatus(
        order.id,
        "Cancelled",
      );

      // Update the page using the backend response.
      setOrder(updatedOrder);
      setSelectedStatus(updatedOrder.status);

      alert("Your order has been cancelled successfully!");
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Unable to cancel this order.",
      );
    } finally {
      setUpdating(false);
    }
  };

  // Display a loading message while retrieving the order.
  if (loading) {
    return (
      <div className="order-details-empty">
        <h2>Loading Order...</h2>
        <p>Please wait while we retrieve your order information.</p>
      </div>
    );
  }

  // Display an error if the backend request fails.
  if (error) {
    return (
      <div className="order-details-empty">
        <div className="order-details-empty-icon">⚠️</div>

        <h2>Unable to Load Order</h2>

        <p>{error}</p>

        <Link to="/orders" className="order-back-button">
          Back to My Orders
        </Link>
      </div>
    );
  }

  // Display a helpful message if the requested order does not exist.
  if (!order) {
    return (
      <div className="order-details-empty">
        <div className="order-details-empty-icon">📦</div>

        <h2>Order Not Found</h2>

        <p>We couldn't find the order you're looking for.</p>

        <Link to="/orders" className="order-back-button">
          Back to My Orders
        </Link>
      </div>
    );
  }

  const orderStatus = order.status || "Processing";

  // Format the order date.
  const orderDate = new Date(order.orderDate).toLocaleDateString(
    "en-NZ",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
    },
  );

  // Determine which status options are valid for this order.
  const availableStatuses =
    orderStatus === "Processing"
      ? ["Processing", "Shipped"]
      : orderStatus === "Shipped"
        ? ["Shipped", "Delivered"]
        : [orderStatus];

  return (
    <main className="order-details-page">
      {/* Order heading and basic information */}
      <div className="order-details-header">
        <div>
          <Link to="/orders" className="order-breadcrumb">
            ← Back to My Orders
          </Link>

          <h1>Order Details</h1>

          <p>Review your order information and delivery details.</p>
        </div>

        <div className="order-header-info">
          <span>Order Number</span>

          <strong>#{order.id}</strong>

          <span>Placed on {orderDate}</span>
        </div>
      </div>

      {/* Order status management */}
      <section className="order-status-management">
        <div className="order-status-heading">
          <div>
            <h2>Order Status</h2>

            <p>Track the current progress of your order.</p>
          </div>

          <span className={`status status-${orderStatus.toLowerCase()}`}>
            {orderStatus}
          </span>
        </div>

        <div className="order-status-controls">
          <label htmlFor="order-status">
            Update order status
          </label>

          <div className="order-status-actions">
            <select
              id="order-status"
              value={selectedStatus}
              disabled={updating || ["Delivered", "Cancelled"].includes(orderStatus)}
              onChange={(event) => setSelectedStatus(event.target.value)}
            >
              {availableStatuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="order-update-button"
              onClick={handleStatusUpdate}
              disabled={
                updating ||
                ["Delivered", "Cancelled"].includes(orderStatus) ||
                selectedStatus === orderStatus
              }
            >
              {updating ? "Updating..." : "Update Status"}
            </button>

            {orderStatus === "Processing" && (
              <button
                type="button"
                className="order-cancel-button"
                onClick={handleCancelOrder}
                disabled={updating}
              >
                {updating ? "Please wait..." : "Cancel Order"}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Customer and shipping information */}
      <div className="order-information-grid">
        <section className="order-information-card">
          <div className="order-section-heading">
            <span className="order-section-icon">👤</span>

            <h2>Customer Information</h2>
          </div>

          <div className="order-information-content">
            <div>
              <span>Full Name</span>

              <strong>{order.fullName || "Not provided"}</strong>
            </div>

            <div>
              <span>Email Address</span>

              <strong>{order.email || "Not provided"}</strong>
            </div>

            <div>
              <span>Phone Number</span>

              <strong>{order.phone || "Not provided"}</strong>
            </div>
          </div>
        </section>

        <section className="order-information-card">
          <div className="order-section-heading">
            <span className="order-section-icon">📍</span>

            <h2>Shipping Address</h2>
          </div>

          <div className="order-information-content">
            <div>
              <span>Street Address</span>

              <strong>{order.address || "Not provided"}</strong>
            </div>

            <div>
              <span>City</span>

              <strong>{order.city || "Not provided"}</strong>
            </div>

            <div>
              <span>Postcode</span>

              <strong>{order.postcode || "Not provided"}</strong>
            </div>

            <div>
              <span>Country</span>

              <strong>{order.country || "Not provided"}</strong>
            </div>
          </div>
        </section>
      </div>

      {/* Products included in this order */}
      <section className="order-products-section">
        <div className="order-section-heading">
          <span className="order-section-icon">🛍️</span>

          <h2>Products Ordered</h2>
        </div>

        <div className="order-products-list">
          {(order.items || []).map((item) => (
            <div
              className="order-product-row"
              key={item.productId}
            >
              <img
                src={item.imageUrl}
                alt={item.productName}
                className="order-product-image"
              />

              <div className="order-product-info">
                <h3>{item.productName}</h3>

                <p>Quantity: {item.quantity}</p>

                <span>{formatPrice(item.unitPrice)} each</span>
              </div>

              <strong className="order-product-subtotal">
                {formatPrice(item.lineTotal)}
              </strong>
            </div>
          ))}
        </div>
      </section>

      {/* Order payment summary */}
      <section className="order-summary-section">
        <h2>Order Summary</h2>

        <div className="order-summary-row">
          <span>Subtotal</span>

          <strong>{formatPrice(order.subtotal)}</strong>
        </div>

        <div className="order-summary-row">
          <span>Shipping</span>

          <strong>{formatPrice(order.shippingCost)}</strong>
        </div>

        <div className="order-summary-total">
          <span>Total</span>

          <strong>{formatPrice(order.total)}</strong>
        </div>

        <p className="order-summary-note">
          This order was created using the BinodShopZone demo checkout.
        </p>
      </section>

      <div className="order-details-footer">
        <Link to="/orders" className="order-back-button">
          Back to My Orders
        </Link>
      </div>
    </main>
  );
}

export default OrderDetails;