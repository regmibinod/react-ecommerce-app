import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import { getProducts, getCategories } from "../services/productApi";

import "../styles/categories.css";

function Categories() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch categories and products from the backend.
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [categoriesData, productsData] = await Promise.all([
          getCategories(),
          getProducts(),
        ]);

        setCategories(categoriesData);
        setProducts(productsData);
      } catch (error) {
        console.error("Failed to load categories:", error);
        setError("Unable to load categories. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Display a loading message while data is being fetched.
  if (loading) {
    return <p className="loading">Loading categories...</p>;
  }

  // Display an error if the backend request fails.
  if (error) {
    return <p className="error-loading">{error}</p>;
  }

  return (
    <div className="category-container">
      <div className="category-heading">
        <span>EXPLORE OUR COLLECTION</span>
        <h1>Shop by Category</h1>
        <p>Discover something special from our range of collections.</p>
      </div>

      {categories.length === 0 ? (
        <p className="loading">No categories available yet.</p>
      ) : (
        <div className="category-grid">
          {categories.map((category) => {
            // Count products belonging to this category.
            const productCount = products.filter(
              (product) =>
                product.categoryId === category.id ||
                product.category?.toLowerCase() ===
                  category.name?.toLowerCase(),
            ).length;

            return (
              <Link
                to={`/products?category=${encodeURIComponent(category.name)}`}
                className="category-card"
                key={category.id}
              >
                {category.imageUrl ? (
                  <img
                    src={category.imageUrl}
                    alt={category.name}
                    className="category-image"
                  />
                ) : (
                  <span className="category-icon">🛍️</span>
                )}

                <h2>{category.name}</h2>

                <p>
                  {category.description ||
                    `Explore our ${category.name} collection.`}
                </p>

                <span className="category-count">
                  {productCount} Products
                </span>

                <span className="category-link">
                  Explore Collection →
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Categories;