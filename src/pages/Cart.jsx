import { CartContext } from "../context/CartContex";
import { Link } from "react-router-dom";
import { useContext } from "react";
import "../styles/cart.css";

function Cart() {
  const { cart, removeFromCart, increaseQuantity, decreaseQuantity } =
    useContext(CartContext);

  // Ensure the cart is always treated as an array.
  const cartItems = Array.isArray(cart) ? cart : [];

  // Safely convert product prices and quantities into numbers.
  const getPrice = (item) => {
    const price = Number(item.price);
    return Number.isFinite(price) && price >= 0 ? price : 0;
  };

  const getQuantity = (item) => {
    const quantity = Number(item.quantity);
    return Number.isInteger(quantity) && quantity > 0 ? quantity : 1;
  };

  // Calculate the total price of all products in the cart.
  const totalPrice = cartItems.reduce((total, item) => {
    return total + getPrice(item) * getQuantity(item);
  }, 0);

  // Calculate the total number of individual products.
  const totalItems = cartItems.reduce((total, item) => {
    return total + getQuantity(item);
  }, 0);

  // Format prices consistently in New Zealand dollars.
  const formatPrice = (price) =>
    new Intl.NumberFormat("en-NZ", {
      style: "currency",
      currency: "NZD",
    }).format(Number.isFinite(price) ? price : 0);

  // Display an empty-cart message when there are no products.
  if (cartItems.length === 0) {
    return (
      <div className="cart-empty">
        <div className="empty-cart-icon" aria-hidden="true">
          🛒
        </div>

        <h1>Your Shopping Cart Is Empty</h1>

        <p>
          Looks like you haven't added anything to your cart yet.
          Explore our collection and find something you love!
        </p>

        <Link to="/products" className="cart-empty-btn">
          Start Shopping →
        </Link>
      </div>
    );
  }

  return (
    <div className="cart-container">
      {/* Cart page heading */}
      <div className="cart-heading">
        <div>
          <h1>Your Shopping Cart</h1>

          <p>
            {totalItems} {totalItems === 1 ? "item" : "items"} in your cart
          </p>
        </div>

        <Link to="/products" className="continue-shopping">
          ← Continue Shopping
        </Link>
      </div>

      <div className="cart-layout">
        {/* Shopping cart products */}
        <div className="cart-items">
          {cartItems.map((item) => {
            const price = getPrice(item);
            const quantity = getQuantity(item);
            const itemSubtotal = price * quantity;

            return (
              <div className="cart-item" key={item.id}>
                {/* Product image */}
                <div className="cart-product-image">
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.title || "Shopping cart product"}
                      onError={(event) => {
                        // Hide the image if its URL is unavailable.
                        event.currentTarget.style.display = "none";
                      }}
                    />
                  )}
                </div>

                {/* Product information and quantity controls */}
                <div className="cart-item-details">
                  <h3>{item.title || "Product"}</h3>

                  <p className="cart-item-price">
                    {formatPrice(price)}
                  </p>

                  {/* Product quantity controls */}
                  <div className="cart-quantity-control">
                    <button
                      type="button"
                      onClick={() => decreaseQuantity(item.id)}
                      disabled={quantity <= 1}
                      aria-label={`Decrease quantity of ${item.title || "product"}`}
                    >
                      −
                    </button>

                    <span aria-live="polite">{quantity}</span>

                    <button
                      type="button"
                      onClick={() => increaseQuantity(item.id)}
                      aria-label={`Increase quantity of ${item.title || "product"}`}
                    >
                      +
                    </button>
                  </div>

                  {/* Remove product from cart */}
                  <button
                    type="button"
                    className="remove-item-btn"
                    onClick={() => removeFromCart(item.id)}
                    aria-label={`Remove ${item.title || "product"} from cart`}
                  >
                    Remove
                  </button>
                </div>

                {/* Individual product subtotal */}
                <div className="cart-item-subtotal">
                  <span>Subtotal</span>
                  <strong>{formatPrice(itemSubtotal)}</strong>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order summary */}
        <aside className="cart-summary">
          <h2>Order Summary</h2>

          <div className="summary-row">
            <span>Subtotal</span>
            <span>{formatPrice(totalPrice)}</span>
          </div>

          <div className="summary-row">
            <span>Shipping</span>
            <span className="free-shipping">Free</span>
          </div>

          <div className="summary-divider"></div>

          <div className="summary-total">
            <span>Total</span>
            <strong>{formatPrice(totalPrice)}</strong>
          </div>

          <p className="shipping-note">
            Shipping is currently free for this demo store.
          </p>

          <Link to="/checkout" className="checkout-btn">
            Proceed to Checkout →
          </Link>

          <div className="secure-checkout">
            🔒 Demo checkout experience
          </div>
        </aside>
      </div>
    </div>
  );
}

export default Cart;