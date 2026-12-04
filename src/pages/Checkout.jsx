import { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";

import "../styles/checkout.css";
import countries from "../data/countries";
import OrderSummary from "../components/OrderSummary";

import { CartContext } from "../context/CartContex";
import { createOrder } from "../services/orderApi";

function Checkout() {
  // Store the customer's contact and shipping information.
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

    // Clear the previous error when the customer updates information.
    if (error) {
      setError("");
    }
  };

  // Extract a useful error message from the backend response.
  const getErrorMessage = (error) => {
    const responseData = error.response?.data;

    // ASP.NET Core validation errors can be returned in an errors object.
    if (responseData?.errors) {
      const validationMessages = Object.values(responseData.errors)
        .flat()
        .filter(Boolean);

      if (validationMessages.length > 0) {
        return validationMessages.join(" ");
      }
    }

    return (
      responseData?.message ||
      responseData?.detail ||
      responseData?.title ||
      error.message ||
      "Unable to place your order. Please try again."
    );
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
    if (!Array.isArray(cart) || cart.length === 0) {
      setError("Your cart is empty. Please add products before checkout.");
      return;
    }

    // Check that every cart item contains a valid product ID and quantity.
    const invalidCartItem = cart.some((item) => {
      const productId = Number(item.id);
      const quantity = Number(item.quantity);

      return (
        !Number.isInteger(productId) ||
        productId <= 0 ||
        !Number.isInteger(quantity) ||
        quantity <= 0
      );
    });

    if (invalidCartItem) {
      setError(
        "Your cart contains an invalid product or quantity. Please review your cart."
      );
      return;
    }

    // Remove unnecessary spaces from customer information.
    const cleanedCustomer = {
      fullName: customer.fullName.trim(),
      email: customer.email.trim(),
      phone: customer.phone.trim(),
      address: customer.address.trim(),
      city: customer.city.trim(),
      postcode: customer.postcode.trim(),
      country: customer.country.trim(),
    };

    // Prevent whitespace-only values from being submitted.
    const missingInformation = Object.values(cleanedCustomer).some(
      (value) => !value
    );

    if (missingInformation) {
      setError("Please complete all customer and shipping information.");
      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare the order data expected by the backend CreateOrderDto.
      const orderData = {
        ...cleanedCustomer,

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
      // Display a useful error returned by the backend.
      setError(getErrorMessage(error));
    } finally {
      // Re-enable the Place Order button.
      setIsSubmitting(false);
    }
  };

  // Redirect customers to the products page if their cart is empty.
  if (!cart || cart.length === 0) {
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

      {/* Display checkout errors when validation or order saving fails. */}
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
              disabled={isSubmitting}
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
              disabled={isSubmitting}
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
              disabled={isSubmitting}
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
              disabled={isSubmitting}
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
              disabled={isSubmitting}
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
              disabled={isSubmitting}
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
              disabled={isSubmitting}
            />

            <datalist id="country-list">
              {countries.map((country) => (
                <option key={country} value={country} />
              ))}
            </datalist>
          </div>
        </section>

        {/* Submit the order to the backend. */}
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