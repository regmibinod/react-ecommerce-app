import { createContext, useState, useEffect } from "react";

export const CartContext = createContext();

export function CartProvider({ children }) {
  // Retrieve the previously saved cart from LocalStorage.
  // If no saved cart exists, initialise with an empty array.
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem("cart");
    return savedCart ? JSON.parse(savedCart) : [];
  });

  // Automatically save cart data whenever the cart state changes.
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  // Add a product to the cart without exceeding available stock.
  const addToCart = (product) => {
    setCart((previousCart) => {
      const existingProduct = previousCart.find(
        (item) => String(item.id) === String(product.id),
      );

      // Get the available stock quantity.
      const stock = product.stock ?? 10;

      // Prevent adding products when they are out of stock.
      if (stock <= 0) {
        return previousCart;
      }

      // Check whether the product already exists in the cart.
      if (existingProduct) {
        // Prevent the cart quantity from exceeding available stock.
        if (existingProduct.quantity >= stock) {
          return previousCart;
        }

        return previousCart.map((item) =>
          String(item.id) === String(product.id)
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }

      // Add a new product with an initial quantity of one.
      return [...previousCart, { ...product, quantity: 1 }];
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

        const stock = item.stock ?? 10;

        // Stop increasing when the available stock limit is reached.
        if (item.quantity >= stock) {
          return item;
        }

        return {
          ...item,
          quantity: item.quantity + 1,
        };
      }),
    );
  };

  // Decrease product quantity.
  // Remove the product automatically when its quantity reaches zero.
  const decreaseQuantity = (productID) => {
    setCart((previousCart) =>
      previousCart
        .map((item) =>
          String(item.id) === String(productID)
            ? { ...item, quantity: item.quantity - 1 }
            : item,
        )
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