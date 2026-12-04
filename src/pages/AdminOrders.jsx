import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";

import { getOrders } from "../services/orderApi";

import "../styles/adminorders.css";

// Format prices consistently in New Zealand dollars.
const formatPrice = (amount) => {
  const numericAmount = Number(amount);

  return new Intl.NumberFormat("en-NZ", {
    style: "currency",
    currency: "NZD",
  }).format(Number.isFinite(numericAmount) ? numericAmount : 0);
};

// Format order dates safely.
const formatDate = (date) => {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  // Avoid displaying "Invalid Date".
  if (Number.isNaN(parsedDate.getTime())) {
    return "N/A";
  }

  return parsedDate.toLocaleDateString("en-NZ", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

function AdminOrders() {
  // Store orders retrieved from the backend.
  const [orders, setOrders] = useState([]);

  // Track loading and error states.
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Store search and filter values.
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Track the currently selected page.
  const [currentPage, setCurrentPage] = useState(1);

  // Define how many orders appear on each page.
  const ordersPerPage = 5;

  // Track whether the component is still mounted.
  const isMounted = useRef(false);

  // Retrieve all orders from the ASP.NET Core backend.
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getOrders();

      // Ensure the backend returned an array.
      if (!Array.isArray(data)) {
        throw new Error("The server returned an unexpected order response.");
      }

      // Update state only if the component is still mounted.
      if (isMounted.current) {
        setOrders(data);
        setCurrentPage(1);
      }
    } catch (error) {
      if (isMounted.current) {
        setError(
          error.response?.data?.message ||
            error.message ||
            "Unable to retrieve orders. Please try again.",
        );
      }
    } finally {
      if (isMounted.current) {
        setLoading(false);
      }
    }
  };

  // Fetch orders when the Admin Orders page first loads.
  useEffect(() => {
    isMounted.current = true;

    fetchOrders();

    return () => {
      isMounted.current = false;
    };
  }, []);

  // Refresh orders from the backend database.
  const handleRefresh = () => {
    fetchOrders();
  };

  // Clear search and status filters.
  const handleClearFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setCurrentPage(1);
  };

  // Filter orders using the search term and selected status.
  const filteredOrders = orders.filter((order) => {
    const searchTerm = search.toLowerCase().trim();

    const orderId = String(order.id ?? "").toLowerCase();

    const customerName = String(
      order.fullName ?? "",
    ).toLowerCase();

    const matchesSearch =
      orderId.includes(searchTerm) ||
      customerName.includes(searchTerm);

    const orderStatus = order.status || "Processing";

    const matchesStatus =
      statusFilter === "All" ||
      orderStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Calculate pagination values.
  const totalPages = Math.ceil(
    filteredOrders.length / ordersPerPage,
  );

  // Keep the current page within valid limits.
  const safeCurrentPage = Math.min(
    currentPage,
    Math.max(totalPages, 1),
  );

  const startIndex = (safeCurrentPage - 1) * ordersPerPage;

  // Retrieve orders belonging to the current page.
  const currentOrders = filteredOrders.slice(
    startIndex,
    startIndex + ordersPerPage,
  );

  return (
    <main className="admin-orders">
      {/* Page heading */}
      <section className="admin-orders-header">
        <div>
          <span className="admin-orders-eyebrow">
            STORE MANAGEMENT
          </span>

          <h1>Manage Orders</h1>

          <p>
            View, search and manage all customer orders
            from your store.
          </p>
        </div>

        <button
          type="button"
          className="admin-refresh-button"
          onClick={handleRefresh}
          disabled={loading}
          aria-label="Refresh orders"
        >
          <span aria-hidden="true">↻</span>
          {loading ? "Refreshing..." : "Refresh Orders"}
        </button>
      </section>

      {/* Search and filtering */}
      <section className="admin-order-toolbar">
        <div className="admin-order-search">
          <label htmlFor="order-search">
            Search Orders
          </label>

          <input
            id="order-search"
            type="search"
            placeholder="Search by order ID or customer name..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setCurrentPage(1);
            }}
          />
        </div>

        <div className="admin-order-filter">
          <label htmlFor="order-status-filter">
            Filter by Status
          </label>

          <select
            id="order-status-filter"
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="All">All Orders</option>
            <option value="Processing">Processing</option>
            <option value="Shipped">Shipped</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        <button
          type="button"
          className="admin-clear-filters"
          onClick={handleClearFilters}
          disabled={search === "" && statusFilter === "All"}
        >
          Clear Filters
        </button>
      </section>

      {/* Order results */}
      <section className="admin-orders-content">
        <div className="admin-orders-results-header">
          <div>
            <h2>All Orders</h2>

            <p>
              {filteredOrders.length}{" "}
              {filteredOrders.length === 1 ? "order" : "orders"} found
            </p>
          </div>

          <span className="admin-orders-count">
            {filteredOrders.length} Total
          </span>
        </div>

        {/* Loading state */}
        {loading ? (
          <div
            className="admin-orders-empty"
            role="status"
            aria-live="polite"
          >
            <h3>Loading Orders...</h3>

            <p>
              Please wait while we retrieve orders from the database.
            </p>
          </div>
        ) : error ? (
          /* Error state */
          <div className="admin-orders-empty" role="alert">
            <span className="admin-orders-empty-icon">
              ⚠️
            </span>

            <h3>Unable to Load Orders</h3>

            <p>{error}</p>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading}
            >
              Try Again
            </button>
          </div>
        ) : filteredOrders.length === 0 ? (
          /* Empty state */
          <div className="admin-orders-empty">
            <span className="admin-orders-empty-icon">
              📭
            </span>

            <h3>No matching orders found</h3>

            <p>
              Try changing your search term or selecting
              a different order status.
            </p>

            <button
              type="button"
              onClick={handleClearFilters}
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <>
            {/* Orders table */}
            <div className="admin-orders-table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Order ID</th>
                    <th scope="col">Customer</th>
                    <th scope="col">Date</th>
                    <th scope="col">Total</th>
                    <th scope="col">Status</th>
                    <th scope="col">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {currentOrders.map((order) => {
                    const status = order.status || "Processing";

                    // Create a safe CSS class from the order status.
                    const statusClass = String(status)
                      .toLowerCase()
                      .replace(/[^a-z0-9-]/g, "");

                    return (
                      <tr key={order.id}>
                        <td className="admin-order-id">
                          {order.id}
                        </td>

                        <td className="admin-order-customer">
                          {order.fullName || "Unknown Customer"}
                        </td>

                        <td>{formatDate(order.orderDate)}</td>

                        <td className="admin-order-total">
                          {formatPrice(order.total)}
                        </td>

                        <td>
                          <span
                            className={`status status-${statusClass}`}
                          >
                            {status}
                          </span>
                        </td>

                        <td>
                          <Link
                            to={`/orders/${order.id}`}
                            className="admin-view-order"
                            aria-label={`View details for order ${order.id}`}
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

            {/* Pagination */}
            <div className="admin-orders-pagination">
              <p>
                Showing {startIndex + 1}–
                {Math.min(
                  startIndex + ordersPerPage,
                  filteredOrders.length,
                )}{" "}
                of {filteredOrders.length} orders
              </p>

              <div className="admin-pagination-controls">
                <button
                  type="button"
                  disabled={safeCurrentPage <= 1}
                  onClick={() =>
                    setCurrentPage((previous) =>
                      Math.max(previous - 1, 1),
                    )
                  }
                >
                  ← Previous
                </button>

                <span>
                  Page {safeCurrentPage} of {totalPages}
                </span>

                <button
                  type="button"
                  disabled={safeCurrentPage >= totalPages}
                  onClick={() =>
                    setCurrentPage((previous) =>
                      Math.min(previous + 1, totalPages),
                    )
                  }
                >
                  Next →
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {/* Back to dashboard */}
      <div className="admin-orders-footer">
        <Link to="/admin" className="admin-back-dashboard">
          ← Back to Dashboard
        </Link>
      </div>
    </main>
  );
}

export default AdminOrders;