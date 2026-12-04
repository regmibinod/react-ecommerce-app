import { useState, useEffect, useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import { getOrders } from "../services/orderApi";
import "../styles/admindashboard.css";

// Format all monetary values consistently in NZD.
const formatPrice = (amount) => {
  const value = Number(amount);

  return new Intl.NumberFormat("en-NZ", {
    style: "currency",
    currency: "NZD",
  }).format(Number.isFinite(value) ? value : 0);
};

// Format order dates safely for New Zealand.
const formatDate = (date) => {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "N/A";
  }

  return parsedDate.toLocaleDateString("en-NZ", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// Safely retrieve an order's monetary total.
const getOrderTotal = (order) => {
  const total = Number(order?.total);

  return Number.isFinite(total) && total >= 0 ? total : 0;
};

// Safely retrieve an order's date for sorting.
const getOrderTimestamp = (order) => {
  const timestamp = new Date(order?.orderDate).getTime();

  return Number.isFinite(timestamp) ? timestamp : 0;
};

function AdminDashboard() {
  // Store orders retrieved from the backend.
  const [orders, setOrders] = useState([]);

  // Track loading and error states.
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Prevent state updates after the component is unmounted.
  const isMounted = useRef(false);

  // Retrieve orders from SQL Server through the backend API.
  const fetchOrders = useCallback(async () => {
    try {
      if (isMounted.current) {
        setLoading(true);
        setError("");
      }

      const data = await getOrders();

      // Ensure the API response contains an array of orders.
      if (!Array.isArray(data)) {
        throw new Error("Unexpected orders response from the server.");
      }

      if (isMounted.current) {
        setOrders(data);
      }
    } catch (err) {
      console.error("Failed to load dashboard orders:", err);

      if (isMounted.current) {
        setError(
          "Unable to load dashboard information. Please check your backend connection and try again.",
        );
      }
    } finally {
      if (isMounted.current) {
        setLoading(false);
      }
    }
  }, []);

  // Load dashboard information when the page opens.
  useEffect(() => {
    isMounted.current = true;

    fetchOrders();

    return () => {
      isMounted.current = false;
    };
  }, [fetchOrders]);

  // Refresh dashboard data from SQL Server.
  const handleRefresh = () => {
    fetchOrders();
  };

  // Calculate the total number of orders.
  const totalOrders = orders.length;

  // Exclude cancelled orders from revenue calculations.
  const revenueOrders = orders.filter(
    (order) => order.status !== "Cancelled",
  );

  // Calculate total revenue from non-cancelled orders.
  const totalRevenue = revenueOrders.reduce(
    (total, order) => total + getOrderTotal(order),
    0,
  );

  // Calculate the average order value.
  const averageOrderValue =
    revenueOrders.length > 0
      ? totalRevenue / revenueOrders.length
      : 0;

  // Calculate revenue for each order status.
  const processingRevenue = orders
    .filter((order) => order.status === "Processing")
    .reduce((total, order) => total + getOrderTotal(order), 0);

  const shippedRevenue = orders
    .filter((order) => order.status === "Shipped")
    .reduce((total, order) => total + getOrderTotal(order), 0);

  const deliveredRevenue = orders
    .filter((order) => order.status === "Delivered")
    .reduce((total, order) => total + getOrderTotal(order), 0);

  // Count orders based on their current status.
  const processingOrders = orders.filter(
    (order) => order.status === "Processing",
  ).length;

  const shippedOrders = orders.filter(
    (order) => order.status === "Shipped",
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.status === "Delivered",
  ).length;

  const cancelledOrders = orders.filter(
    (order) => order.status === "Cancelled",
  ).length;

  // Retrieve the five most recent orders.
  const recentOrders = [...orders]
    .sort(
      (a, b) => getOrderTimestamp(b) - getOrderTimestamp(a),
    )
    .slice(0, 5);

  return (
    <main className="admin-dashboard">
      {/* Dashboard heading */}
      <section className="admin-dashboard-header">
        <div>
          <span className="admin-eyebrow">STORE MANAGEMENT</span>

          <h1>Admin Dashboard</h1>

          <p>Welcome to your BinodShopZone administration panel.</p>
        </div>

        <button
          type="button"
          className="dashboard-refresh-button"
          onClick={handleRefresh}
          disabled={loading}
        >
          <span aria-hidden="true">↻</span>{" "}
          {loading ? "Refreshing..." : "Refresh Dashboard"}
        </button>
      </section>

      {/* Display loading or error messages */}
      {loading ? (
        <div
          className="dashboard-empty-state"
          role="status"
          aria-live="polite"
        >
          <h3>Loading dashboard...</h3>
          <p>Please wait while we retrieve your store information.</p>
        </div>
      ) : error ? (
        <div className="dashboard-empty-state" role="alert">
          <h3>Something went wrong</h3>
          <p>{error}</p>

          <button
            type="button"
            className="dashboard-refresh-button"
            onClick={handleRefresh}
          >
            Try Again
          </button>
        </div>
      ) : (
        <>
          {/* Main dashboard statistics */}
          <section className="dashboard-section">
            <div className="dashboard-section-heading">
              <div>
                <h2>Store Overview</h2>
                <p>A quick overview of your store performance.</p>
              </div>
            </div>

            <div className="dashboard-stats">
              <article className="stat-card stat-orders">
                <div className="stat-card-icon" aria-hidden="true">
                  📦
                </div>
                <h3>Total Orders</h3>
                <p>{totalOrders}</p>
                <span>All customer orders</span>
              </article>

              <article className="stat-card stat-revenue">
                <div className="stat-card-icon" aria-hidden="true">
                  💰
                </div>
                <h3>Total Revenue</h3>
                <p>{formatPrice(totalRevenue)}</p>
                <span>Excluding cancelled orders</span>
              </article>

              <article className="stat-card stat-average">
                <div className="stat-card-icon" aria-hidden="true">
                  📊
                </div>
                <h3>Average Order Value</h3>
                <p>{formatPrice(averageOrderValue)}</p>
                <span>Per non-cancelled order</span>
              </article>

              <article className="stat-card stat-processing">
                <div className="stat-card-icon" aria-hidden="true">
                  ⏳
                </div>
                <h3>Processing Orders</h3>
                <p>{processingOrders}</p>
                <span>Awaiting fulfilment</span>
              </article>

              <article className="stat-card stat-shipped">
                <div className="stat-card-icon" aria-hidden="true">
                  🚚
                </div>
                <h3>Shipped Orders</h3>
                <p>{shippedOrders}</p>
                <span>On their way</span>
              </article>

              <article className="stat-card stat-delivered">
                <div className="stat-card-icon" aria-hidden="true">
                  ✅
                </div>
                <h3>Delivered Orders</h3>
                <p>{deliveredOrders}</p>
                <span>Successfully delivered</span>
              </article>

              <article className="stat-card stat-cancelled">
                <div className="stat-card-icon" aria-hidden="true">
                  ❌
                </div>
                <h3>Cancelled Orders</h3>
                <p>{cancelledOrders}</p>
                <span>Cancelled transactions</span>
              </article>
            </div>
          </section>

          {/* Revenue breakdown */}
          <section className="revenue-breakdown">
            <div className="dashboard-section-heading">
              <div>
                <h2>Revenue Breakdown</h2>
                <p>Revenue grouped by current order status.</p>
              </div>
            </div>

            <div className="revenue-grid">
              <article className="revenue-card">
                <span className="revenue-indicator processing-indicator"></span>
                <div>
                  <h3>Processing Revenue</h3>
                  <p>{formatPrice(processingRevenue)}</p>
                </div>
              </article>

              <article className="revenue-card">
                <span className="revenue-indicator shipped-indicator"></span>
                <div>
                  <h3>Shipped Revenue</h3>
                  <p>{formatPrice(shippedRevenue)}</p>
                </div>
              </article>

              <article className="revenue-card">
                <span className="revenue-indicator delivered-indicator"></span>
                <div>
                  <h3>Delivered Revenue</h3>
                  <p>{formatPrice(deliveredRevenue)}</p>
                </div>
              </article>
            </div>
          </section>

          {/* Recent customer orders */}
          <section className="recent-orders">
            <div className="recent-orders-header">
              <div>
                <h2>Recent Orders</h2>
                <p>
                  View the latest customer orders placed in your store.
                </p>
              </div>

              <Link to="/admin/orders" className="view-all-orders">
                View All Orders →
              </Link>
            </div>

            {recentOrders.length === 0 ? (
              <div className="dashboard-empty-state">
                <span aria-hidden="true">📭</span>
                <h3>No orders yet</h3>
                <p>
                  Customer orders will appear here when they are placed.
                </p>
              </div>
            ) : (
              <div className="recent-orders-table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Date</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentOrders.map((order) => {
                      const status = order.status || "Processing";

                      return (
                        <tr key={order.id}>
                          <td className="order-id-cell">
                            {order.id}
                          </td>

                          <td className="customer-name-cell">
                            {order.fullName || "Unknown Customer"}
                          </td>

                          <td>{formatDate(order.orderDate)}</td>

                          <td className="order-total-cell">
                            {formatPrice(order.total)}
                          </td>

                          <td>
                            <span
                              className={`status status-${status.toLowerCase()}`}
                            >
                              {status}
                            </span>
                          </td>

                          <td>
                            <Link
                              to={`/orders/${order.id}`}
                              className="view-order-link"
                            >
                              View Details
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Admin management navigation */}
            <div className="manage-orders-footer">
              <Link
                to="/admin/orders"
                className="manage-orders-button"
              >
                Manage All Orders
              </Link>

              <Link
                to="/admin/products"
                className="manage-orders-button"
              >
                Manage Products
              </Link>

              <Link
                to="/admin/categories"
                className="manage-orders-button"
              >
                Manage Categories
              </Link>

              <Link
                to="/admin/promotions"
                className="manage-orders-button"
              >
                Manage Promotional Banners
              </Link>
            </div>
          </section>
        </>
      )}
    </main>
  );
}

export default AdminDashboard;