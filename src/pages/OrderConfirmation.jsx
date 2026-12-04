import { useLocation, Link } from "react-router-dom";
import "../styles/orderconfirmation.css";

function OrderConfirmation() {
  // Retrieve the order returned by the backend from the checkout page.
  const location = useLocation();
  const order = location.state?.order;

  // Check whether valid order information is available.
  if (!order || !order.id) {
    return (
      <div className="oc-container">
        <div className="oc-empty">
          <span className="oc-empty-icon">📭</span>

          <h1>No order found</h1>

          <p>
            Order information is unavailable. Please check your order history
            if you have already placed an order.
          </p>

          <Link to="/products" className="oc-primary-btn">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  // Safely format currency using New Zealand dollars.
  const formatPrice = (price) => {
    const numericPrice = Number(price);

    if (!Number.isFinite(numericPrice)) {
      return "N/A";
    }

    return new Intl.NumberFormat("en-NZ", {
      style: "currency",
      currency: "NZD",
    }).format(numericPrice);
  };

  // Safely format the order date.
  const formatOrderDate = (dateValue) => {
    if (!dateValue) {
      return "Not available";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "Not available";
    }

    return date.toLocaleDateString("en-NZ", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  // Safely retrieve the products included in the order.
  const orderItems = Array.isArray(order.items) ? order.items : [];

  // Use the backend's saved order date.
  const orderDate = formatOrderDate(order.orderDate);

  return (
    <div className="oc-container">
      {/* Display the successful order confirmation message. */}
      <div className="oc-hero">
        <div className="oc-check" aria-label="Order successful">
          ✓
        </div>

        <h1 className="oc-title">Thank you for your order!</h1>

        <p className="oc-subtitle">
          Your order has been placed successfully.
        </p>

        <span className="oc-id">Order #{order.id}</span>
      </div>

      <div className="oc-card">
        {/* Display customer and shipping information. */}
        <div className="oc-info-grid">
          <div className="oc-info-block">
            <span className="oc-label">Customer</span>
            <span className="oc-value">
              {order.fullName || "Not available"}
            </span>
          </div>

          <div className="oc-info-block">
            <span className="oc-label">Email</span>
            <span className="oc-value">
              {order.email || "Not available"}
            </span>
          </div>

          <div className="oc-info-block">
            <span className="oc-label">Phone</span>
            <span className="oc-value">
              {order.phone || "Not available"}
            </span>
          </div>

          <div className="oc-info-block">
            <span className="oc-label">Order Date</span>
            <span className="oc-value">{orderDate}</span>
          </div>

          <div className="oc-info-block">
            <span className="oc-label">Shipping To</span>
            <span className="oc-value">
              {[
                order.address,
                order.city,
                order.postcode,
                order.country,
              ]
                .filter(Boolean)
                .join(", ") || "Not available"}
            </span>
          </div>

          <div className="oc-info-block">
            <span className="oc-label">Order Status</span>
            <span className="oc-value">
              {order.status || "Processing"}
            </span>
          </div>
        </div>

        {/* Display all products included in the order. */}
        <h2 className="oc-section-title">Items Ordered</h2>

        <div className="oc-items">
          {orderItems.length > 0 ? (
            orderItems.map((item, index) => (
              <div
                className="oc-item"
                key={item.id || item.productId || index}
              >
                <img
                  className="oc-item-image"
                  src={item.imageUrl || "/images/placeholder.png"}
                  alt={item.productName || "Ordered product"}
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = "/images/placeholder.png";
                  }}
                />

                <div className="oc-item-info">
                  <p className="oc-item-name">
                    {item.productName || "Product"}
                  </p>

                  <p className="oc-item-meta">
                    {formatPrice(item.unitPrice)} × {item.quantity || 0}
                  </p>
                </div>

                <p className="oc-item-price">
                  {formatPrice(item.lineTotal)}
                </p>
              </div>
            ))
          ) : (
            <p>No product details are available for this order.</p>
          )}
        </div>

        {/* Display the backend-calculated order totals. */}
        <div className="oc-totals">
          <div className="oc-row">
            <span>Subtotal</span>
            <span>{formatPrice(order.subtotal)}</span>
          </div>

          <div className="oc-row">
            <span>Shipping</span>
            <span>{formatPrice(order.shippingCost)}</span>
          </div>

          <div className="oc-row oc-total">
            <span>Total</span>
            <span>{formatPrice(order.total)}</span>
          </div>
        </div>
      </div>

      {/* Allow customers to continue shopping. */}
      <div className="oc-actions">
        <Link to="/products" className="oc-primary-btn">
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}

export default OrderConfirmation;