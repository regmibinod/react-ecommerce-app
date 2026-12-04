import { createContext, useState, useEffect } from "react";

export const CartContext = createContext();

// Safely retrieve the available stock for a product.
// The fallback of 10 preserves the existing demo-store behaviour.
const getProductStock = (product) => {
  const stock = Number(product.stock ?? product.stockQuantity ?? 10);

  return Number.isFinite(stock) && stock >= 0
    ? Math.floor(stock)
    : 0;
};

// Ensure product quantities are always valid positive integers.
const getValidQuantity = (quantity) => {
  const value = Number(quantity);

  return Number.isInteger(value) && value > 0 ? value : 1;
};

// Load previously saved cart data safely.
const loadCart = () => {
  try {
    const savedCart = localStorage.getItem("cart");

    if (!savedCart) {
      return [];
    }

    const parsedCart = JSON.parse(savedCart);

    // Make sure the saved data is an array.
    if (!Array.isArray(parsedCart)) {
      return [];
    }

    // Remove invalid products and correct invalid quantities.
    return parsedCart
      .filter(
        (item) =>
          item &&
          item.id !== undefined &&
          item.id !== null,
      )
      .map((item) => ({
        ...item,
        quantity: getValidQuantity(item.quantity),
      }));
  } catch (error) {
    console.error("Unable to load the saved cart:", error);
    return [];
  }
};

export function CartProvider({ children }) {
  // Retrieve the previously saved cart from localStorage.
  const [cart, setCart] = useState(loadCart);

  // Automatically save cart data whenever the cart changes.
  useEffect(() => {
    try {
      localStorage.setItem("cart", JSON.stringify(cart));
    } catch (error) {
      console.error("Unable to save the cart:", error);
    }
  }, [cart]);

  // Add a product without exceeding its available stock.
  const addToCart = (product) => {
    // Prevent invalid products from being added.
    if (
      !product ||
      product.id === undefined ||
      product.id === null
    ) {
      return;
    }

    setCart((previousCart) => {
      const existingProduct = previousCart.find(
        (item) => String(item.id) === String(product.id),
      );

      const stock = getProductStock(product);

      // Prevent adding products that are out of stock.
      if (stock <= 0) {
        return previousCart;
      }

      // If the product already exists, increase its quantity.
      if (existingProduct) {
        const currentQuantity = getValidQuantity(
          existingProduct.quantity,
        );

        // Prevent the quantity from exceeding available stock.
        if (currentQuantity >= stock) {
          return previousCart;
        }

        return previousCart.map((item) =>
          String(item.id) === String(product.id)
            ? {
                ...item,
                quantity: currentQuantity + 1,
                stock,
              }
            : item,
        );
      }

      // Add a new product with an initial quantity of one.
      return [
        ...previousCart,
        {
          ...product,
          quantity: 1,
          stock,
        },
      ];
    });
  };

  // Remove a product from the cart.
  const removeFromCart = (productID) => {
    setCart((previousCart) =>
      previousCart.filter(
        (item) => String(item.id) !== String(productID),
      ),
    );
  };

  // Increase product quantity without exceeding available stock.
  const increaseQuantity = (productID) => {
    setCart((previousCart) =>
      previousCart.map((item) => {
        if (String(item.id) !== String(productID)) {
          return item;
        }

        const stock = getProductStock(item);
        const currentQuantity = getValidQuantity(item.quantity);

        // Stop increasing when the stock limit is reached.
        if (currentQuantity >= stock) {
          return item;
        }

        return {
          ...item,
          quantity: currentQuantity + 1,
        };
      }),
    );
  };

  // Decrease product quantity.
  // Remove the product automatically when its quantity reaches zero.
  const decreaseQuantity = (productID) => {
    setCart((previousCart) =>
      previousCart
        .map((item) => {
          if (String(item.id) !== String(productID)) {
            return item;
          }

          return {
            ...item,
            quantity: getValidQuantity(item.quantity) - 1,
          };
        })
        .filter((item) => item.quantity > 0),
    );
  };

  // Clear all products from the cart after an order is placed.
  const clearCart = () => {
    setCart([]);
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        increaseQuantity,
        decreaseQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}