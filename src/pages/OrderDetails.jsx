import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";

import "../styles/orderdetails.css";

import {
  getOrderById,
  getMyOrderById,
  updateOrderStatus,
  cancelMyOrder,
} from "../services/orderApi";

import { useAuth } from "../context/AuthContext";
import { useCustomerAuth } from "../context/CustomerAuthContext";

function OrderDetails() {
  const { id } = useParams();

  // Check Admin authentication.
  const { isAuthenticated: isAdminAuthenticated } = useAuth();

  // Check Customer authentication.
  const { isCustomerAuthenticated } = useCustomerAuth();

  // Give Customer authentication priority.
  const isCustomer = isCustomerAuthenticated;
  const isAdmin = !isCustomer && isAdminAuthenticated;

  const [order, setOrder] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState("Processing");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(false);

  // Retrieve the order using the correct authenticated API.
  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        setError("");

        // TEMPORARY DIAGNOSTIC: Check authentication states.
        console.log("Order Details Authentication:", {
          isAdminAuthenticated,
          isCustomerAuthenticated,
          isAdmin,
          isCustomer,
        });

        let orderData;

        if (isCustomer) {
          orderData = await getMyOrderById(Number(id));
        } else if (isAdmin) {
          orderData = await getOrderById(Number(id));
        } else {
          setError("Please sign in to view this order.");
          return;
        }

        setOrder(orderData);
        setSelectedStatus(orderData.status || "Processing");
      } catch (error) {
        console.error("Unable to retrieve order:", error);

        setError(
          error.response?.data?.message ||
            "Unable to retrieve this order. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [
    id,
    isAdmin,
    isCustomer,
    isAdminAuthenticated,
    isCustomerAuthenticated,
  ]);

  // Format prices using New Zealand dollars.
  const formatPrice = (price) =>
    new Intl.NumberFormat("en-NZ", {
      style: "currency",
      currency: "NZD",
    }).format(Number(price) || 0);

  // Update order status through the Admin endpoint.
  const handleStatusUpdate = async () => {
    if (!isAdmin || !order || selectedStatus === order.status || updating) {
      return;
    }

    try {
      setUpdating(true);

      const updatedOrder = await updateOrderStatus(
        order.id,
        selectedStatus
      );

      setOrder(updatedOrder);
      setSelectedStatus(updatedOrder.status);

      alert("Order status updated successfully!");
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Unable to update the order status."
      );

      setSelectedStatus(order.status);
    } finally {
      setUpdating(false);
    }
  };

  // Allow Admins and Customers to cancel Processing orders.
  const handleCancelOrder = async () => {
    if (
      (!isAdmin && !isCustomer) ||
      !order ||
      order.status !== "Processing" ||
      updating
    ) {
      return;
    }

    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this order? This action cannot be undone."
    );

    if (!confirmCancel) {
      return;
    }

    try {
      setUpdating(true);

      let updatedOrder;

      if (isCustomer) {
        updatedOrder = await cancelMyOrder(order.id);
      } else {
        updatedOrder = await updateOrderStatus(
          order.id,
          "Cancelled"
        );
      }

      setOrder(updatedOrder);
      setSelectedStatus(updatedOrder.status);

      alert("Order has been cancelled successfully!");
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Unable to cancel this order. Please try again."
      );
    } finally {
      setUpdating(false);
    }
  };

  // Display loading message.
  if (loading) {
    return (
      <div className="order-details-empty">
        <h2>Loading Order...</h2>
        <p>Please wait while we retrieve your order information.</p>
      </div>
    );
  }

  // Display request errors.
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

  // Handle missing orders.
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

  // Format order date.
  const orderDate = new Date(order.orderDate).toLocaleDateString(
    "en-NZ",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );

  // Determine valid status options.
  const availableStatuses =
    orderStatus === "Processing"
      ? ["Processing", "Shipped"]
      : orderStatus === "Shipped"
        ? ["Shipped", "Delivered"]
        : [orderStatus];

  return (
    <main className="order-details-page">
      <div className="order-details-header">
        <div>
          <Link to="/orders" className="order-breadcrumb">
            ← Back to My Orders
          </Link>

          <h1>Order Details</h1>

          <p>
            Review your order information and delivery details.
          </p>
        </div>

        <div className="order-header-info">
          <span>Order Number</span>
          <strong>#{order.id}</strong>
          <span>Placed on {orderDate}</span>
        </div>
      </div>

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

        {/* Admin-only status management. */}
        {isAdmin && (
          <div className="order-status-controls">
            <label htmlFor="order-status">
              Update order status
            </label>

            <div className="order-status-actions">
              <select
                id="order-status"
                value={selectedStatus}
                disabled={
                  updating ||
                  ["Delivered", "Cancelled"].includes(orderStatus)
                }
                onChange={(event) =>
                  setSelectedStatus(event.target.value)
                }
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
            </div>
          </div>
        )}

        {/* Customer status information. */}
        {isCustomer && (
          <p>
            You can track your order status here. Our team will
            update it as your order progresses.
          </p>
        )}

        {/* Admin and Customer cancellation button. */}
        {(isAdmin || isCustomer) && orderStatus === "Processing" && (
          <div className="order-status-controls">
            {isCustomer && (
              <p>
                You can cancel this order while it is still being processed.
              </p>
            )}

            <button
              type="button"
              className="order-cancel-button"
              onClick={handleCancelOrder}
              disabled={updating}
            >
              {updating ? "Cancelling..." : "Cancel Order"}
            </button>
          </div>
        )}
      </section>

      {/* Customer information. */}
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

        {/* Shipping address. */}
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

      {/* Ordered products. */}
      <section className="order-products-section">
        <div className="order-section-heading">
          <span className="order-section-icon">🛍️</span>
          <h2>Products Ordered</h2>
        </div>

        <div className="order-products-list">
          {(order.items || []).map((item, index) => (
            <div
              className="order-product-row"
              key={`${item.productId}-${index}`}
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

      {/* Order payment summary. */}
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