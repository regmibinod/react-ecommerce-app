import { useEffect, useState } from "react";
import "../styles/adminproducts.css";

import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../services/productApi";

function AdminProducts() {
  // Store the product catalogue.
  const [products, setProducts] = useState([]);

  // Track loading and error states.
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Manage product search and category filtering.
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  // Control the add/edit form.
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  // Store product information, including available stock.
  const [formData, setFormData] = useState({
    title: "",
    price: "",
    description: "",
    category: "",
    image: "",
    stock: "10",
  });

  // Store form validation and action messages.
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Fetch products from the ASP.NET Core API when the page loads.
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getProducts();

        setProducts(data);
      } catch (error) {
        console.error("Error fetching products:", error);
        setError("Failed to load products. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Update form fields when the user types.
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  // Open the form for creating a new product.
  const handleAddClick = () => {
    setEditingProduct(null);

    setFormData({
      title: "",
      price: "",
      description: "",
      category: "",
      image: "",
      stock: "10",
    });

    setFormError("");
    setSuccessMessage("");
    setShowForm(true);
  };

  // Open the form with the selected product's information.
  const handleEditClick = (product) => {
    setEditingProduct(product);

    setFormData({
      title: product.title,
      price: String(product.price),
      description: product.description,
      category: product.category,
      image: product.image,
      stock: String(product.stock ?? 10),
    });

    setFormError("");
    setSuccessMessage("");
    setShowForm(true);
  };

  // Validate and save a new or updated product through the API.
  const handleSubmit = async (event) => {
    event.preventDefault();

    setFormError("");
    setSuccessMessage("");

    const price = Number(formData.price);
    const stock = Number(formData.stock);

    // Validate required product information and stock quantity.
    if (
      !formData.title.trim() ||
      !formData.description.trim() ||
      !formData.category.trim() ||
      !formData.image.trim() ||
      formData.price.trim() === "" ||
      !Number.isFinite(price) ||
      price < 0 ||
      formData.stock.trim() === "" ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      setFormError(
        "Please enter valid product information and a whole-number stock quantity.",
      );
      return;
    }

    // Prepare product information using the frontend property names.
    const productData = {
      ...formData,
      price,
      stock,
    };

    try {
      if (editingProduct) {
        // Preserve the existing product ID when updating.
        const updatedProduct = {
          ...editingProduct,
          ...productData,
        };

        // Send the updated product to the backend.
        const savedProduct = await updateProduct(updatedProduct);

        // Update the product in the React state.
        setProducts((previousProducts) =>
          previousProducts.map((product) =>
            product.id === savedProduct.id
              ? savedProduct
              : product,
          ),
        );

        setSuccessMessage("Product updated successfully!");
      } else {
        // Send the new product to the backend.
        // SQL Server generates its unique product ID.
        const savedProduct = await createProduct(productData);

        // Add the newly created product to the React state.
        setProducts((previousProducts) => [
          ...previousProducts,
          savedProduct,
        ]);

        setSuccessMessage("Product added successfully!");
      }

      setShowForm(false);
      setEditingProduct(null);
    } catch (error) {
      console.error("Error saving product:", error);

      setFormError(
        error.response?.data?.title ||
          error.message ||
          "Unable to save product.",
      );
    }
  };

  // Delete a product from the database after confirmation.
  const handleDelete = async (productId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?",
    );

    if (!confirmed) return;

    try {
      // Send the delete request to the backend.
      await deleteProduct(productId);

      // Remove the deleted product from the React state.
      setProducts((previousProducts) =>
        previousProducts.filter(
          (product) => product.id !== productId,
        ),
      );

      setSuccessMessage("Product deleted successfully!");
      setFormError("");
    } catch (error) {
      console.error("Error deleting product:", error);

      setFormError(
        error.response?.data?.title ||
          error.message ||
          "Unable to delete product.",
      );
    }
  };

  // Close the product form.
  const handleCancel = () => {
    setShowForm(false);
    setEditingProduct(null);
    setFormError("");
  };

  // Create a list of unique product categories.
  const categories = [
    ...new Set(products.map((product) => product.category)),
  ];

  // Apply search and category filters.
  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === "all" ||
      product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return <p>Loading products...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <div className="admin-products-page">
      <header className="admin-products-header">
        <div>
          <h1>Product Management</h1>
          <p>Manage your store products from one place.</p>
        </div>

        <button type="button" onClick={handleAddClick}>
          + Add New Product
        </button>
      </header>

      {/* Display product action messages. */}
      {successMessage && (
        <p role="status" className="admin-success-message">
          {successMessage}
        </p>
      )}

      {formError && (
        <p role="alert" className="admin-error-message">
          {formError}
        </p>
      )}

      {/* Product summary. */}
      <section className="admin-products-summary">
        <h2>Total Products: {products.length}</h2>
        <p>Showing {filteredProducts.length} products</p>
      </section>

      {/* Add and edit product form. */}
      {showForm && (
        <section className="admin-product-form-section">
          <h2>
            {editingProduct ? "Edit Product" : "Add New Product"}
          </h2>

          <form onSubmit={handleSubmit}>
            <div>
              <label htmlFor="title">Product Name</label>
              <input
                id="title"
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label htmlFor="price">Price (NZD)</label>
              <input
                id="price"
                type="number"
                name="price"
                min="0"
                step="0.01"
                value={formData.price}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label htmlFor="category">Category</label>
              <input
                id="category"
                type="text"
                name="category"
                value={formData.category}
                onChange={handleChange}
                placeholder="e.g. electronics"
                required
              />
            </div>

            <div>
              <label htmlFor="image">Image URL</label>
              <input
                id="image"
                type="url"
                name="image"
                value={formData.image}
                onChange={handleChange}
                required
              />
            </div>

            {/* Manage available product stock. */}
            <div>
              <label htmlFor="stock">Stock Quantity</label>
              <input
                id="stock"
                type="number"
                name="stock"
                min="0"
                step="1"
                value={formData.stock}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="4"
                required
              />
            </div>

            <div className="admin-product-form-actions">
              <button type="submit">
                {editingProduct ? "Update Product" : "Save Product"}
              </button>

              <button type="button" onClick={handleCancel}>
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Search and category filters. */}
      <section className="admin-products-filters">
        <input
          type="search"
          placeholder="Search products..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          aria-label="Search products"
        />

        <select
          value={selectedCategory}
          onChange={(event) => setSelectedCategory(event.target.value)}
          aria-label="Filter products by category"
        >
          <option value="all">All Categories</option>

          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </section>

      {/* Product management table. */}
      <section className="admin-products-table-section">
        {filteredProducts.length === 0 ? (
          <p>No products found.</p>
        ) : (
          <div className="admin-products-table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <img
                        src={product.image}
                        alt={product.title}
                        width="55"
                      />
                    </td>

                    <td>{product.title}</td>
                    <td>{product.category}</td>

                    <td>
                      {new Intl.NumberFormat("en-NZ", {
                        style: "currency",
                        currency: "NZD",
                      }).format(product.price)}
                    </td>

                    {/* Display stock status. */}
                    <td>
                      {product.stock === 0 ? (
                        <span className="stock-out">
                          Out of stock
                        </span>
                      ) : product.stock <= 5 ? (
                        <span className="stock-low">
                          Low stock ({product.stock})
                        </span>
                      ) : (
                        <span className="stock-available">
                          {product.stock} available
                        </span>
                      )}
                    </td>

                    <td>
                      <button
                        type="button"
                        onClick={() => handleEditClick(product)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(product.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminProducts;