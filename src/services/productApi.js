import axios from "axios";

import {
  getStoredProducts,
  saveStoredProducts,
  hasStoredProducts,
} from "./productStorage";

const API_URL = "https://fakestoreapi.com";

// Retrieve products from LocalStorage or initialise the catalogue from the API.
export const getProducts = async () => {
  // Check whether the catalogue has previously been initialised.
  if (hasStoredProducts()) {
    const storedProducts = getStoredProducts();

    // Add a default stock quantity to older products that don't have stock.
    const productsWithStock = storedProducts.map((product) => ({
      ...product,
      stock: product.stock ?? 10,
    }));

    // Save the updated catalogue while preserving existing product information.
    saveStoredProducts(productsWithStock);

    return productsWithStock;
  }

  // Fetch the initial catalogue when no saved catalogue exists.
  const response = await axios.get(`${API_URL}/products`);

  // Give each newly fetched product an initial stock quantity of 10.
  const productsWithStock = response.data.map((product) => ({
    ...product,
    stock: 10,
  }));

  // Save the initial catalogue for future requests.
  saveStoredProducts(productsWithStock);

  return productsWithStock;
};

// Retrieve a single product using its ID from the local catalogue.
export const getProductById = async (id) => {
  const products = await getProducts();

  return products.find((product) => String(product.id) === String(id));
};