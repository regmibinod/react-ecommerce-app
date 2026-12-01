import { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";

import "../styles/checkout.css";
import countries from "../data/countries";
import OrderSummary from "../components/OrderSummary";

import { CartContext } from "../context/CartContex";
import { createOrder } from "../services/orderApi";

function Checkout() {
  const [customer, setCustomer] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postcode: "",
    country: "",
  });

  // Track checkout errors and order submission status.
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Access cart information and the function to clear the cart.
  const { cart, clearCart } = useContext(CartContext);

  // Allow navigation to the order confirmation page.
  const navigate = useNavigate();

  // Update the corresponding customer field whenever the user types.
  const handleChange = (event) => {
    const { name, value } = event.target;

    setCustomer((prevCustomer) => ({
      ...prevCustomer,
      [name]: value,
    }));
  };

  // Validate the form and submit the order to the backend.
  const handleSubmit = async (event) => {
    event.preventDefault();

    // Prevent multiple submissions.
    if (isSubmitting) {
      return;
    }

    setError("");

    // Prevent customers from placing an order with an empty cart.
    if (cart.length === 0) {
      setError("Your cart is empty. Please add products before checkout.");
      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare the order data expected by the backend CreateOrderDto.
      const orderData = {
        fullName: customer.fullName,
        email: customer.email,
        phone: customer.phone,
        address: customer.address,
        city: customer.city,
        postcode: customer.postcode,
        country: customer.country,

        // Send only product IDs and quantities.
        // The backend retrieves prices and validates stock from SQL Server.
        items: cart.map((item) => ({
          productId: Number(item.id),
          quantity: Number(item.quantity),
        })),
      };

      // Create the order in the backend and receive the saved order.
      const order = await createOrder(orderData);

      // Clear the cart only after the backend successfully creates the order.
      clearCart();

      // Navigate to the confirmation page with the backend order response.
      navigate("/orderconfirmation", {
        state: { order },
      });
    } catch (error) {
      // Extract a useful error message from the backend response.
      const responseData = error.response?.data;

      const errorMessage =
        responseData?.message ||
        responseData?.title ||
        error.message ||
        "Unable to place your order. Please try again.";

      setError(errorMessage);
    } finally {
      // Re-enable the Place Order button.
      setIsSubmitting(false);
    }
  };

  // Redirect customers to the products page if their cart is empty.
  if (cart.length === 0) {
    return (
      <div className="checkout-empty">
        <div className="checkout-empty-icon">🛒</div>

        <h1>Your cart is empty</h1>

        <p>
          You need to add some products before proceeding to checkout.
        </p>

        <Link to="/products" className="checkout-empty-button">
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="checkout-container">
      <h1>Secure Checkout</h1>

      <p className="checkout-description">
        Complete your information below to place your order.
      </p>

      {/* Display checkout errors when stock validation or saving fails. */}
      {error && (
        <div className="checkout-error" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Customer contact information */}
        <section className="customer-information">
          <h2>Contact Information</h2>

          <div>
            <label htmlFor="fullName">Full Name</label>

            <input
              type="text"
              id="fullName"
              name="fullName"
              value={customer.fullName}
              onChange={handleChange}
              placeholder="Enter your full name"
              autoComplete="name"
              required
            />
          </div>

          <div>
            <label htmlFor="email">Email Address</label>

            <input
              type="email"
              id="email"
              name="email"
              value={customer.email}
              onChange={handleChange}
              placeholder="Enter your email address"
              autoComplete="email"
              required
            />
          </div>

          <div>
            <label htmlFor="phone">Phone Number</label>

            <input
              type="tel"
              id="phone"
              name="phone"
              value={customer.phone}
              onChange={handleChange}
              placeholder="Enter your phone number"
              autoComplete="tel"
              required
            />
          </div>
        </section>

        {/* Customer shipping information */}
        <section className="shipping-info">
          <h2>Shipping Information</h2>

          <div>
            <label htmlFor="address">Street Address</label>

            <input
              type="text"
              id="address"
              name="address"
              value={customer.address}
              onChange={handleChange}
              placeholder="Enter your street address"
              autoComplete="street-address"
              required
            />
          </div>

          <div>
            <label htmlFor="city">City</label>

            <input
              type="text"
              id="city"
              name="city"
              value={customer.city}
              onChange={handleChange}
              placeholder="Enter your city"
              autoComplete="address-level2"
              required
            />
          </div>

          <div>
            <label htmlFor="postcode">Postcode</label>

            <input
              type="text"
              id="postcode"
              name="postcode"
              value={customer.postcode}
              onChange={handleChange}
              placeholder="Enter your postcode"
              autoComplete="postal-code"
              required
            />
          </div>

          <div>
            <label htmlFor="country">Country</label>

            <input
              type="text"
              id="country"
              name="country"
              value={customer.country}
              onChange={handleChange}
              placeholder="Start typing your country..."
              list="country-list"
              autoComplete="country-name"
              required
            />

            <datalist id="country-list">
              {countries.map((country) => (
                <option key={country} value={country} />
              ))}
            </datalist>
          </div>
        </section>

        <button
          type="submit"
          className="checkout-submit-button"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Placing Order..." : "Place Order"}
        </button>
      </form>

      {/* Display the customer's order details and total. */}
      <OrderSummary />
    </div>
  );
}

export default Checkout;