import { useEffect, useState } from "react";
import "../styles/adminproducts.css";

import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImage,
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

  // Store product information.
  const [formData, setFormData] = useState({
    title: "",
    price: "",
    description: "",
    category: "",
    image: "",
    stock: "10",
  });

  // Store the selected image file and its preview URL.
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  // Track form submission and validation states.
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [saving, setSaving] = useState(false);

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

  // Release the previous preview URL to avoid unnecessary memory usage.
  useEffect(() => {
    return () => {
      if (imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // Update normal form fields when the user types.
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  // Handle image selection and create a local preview.
  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setFormError("");

    // Validate the selected image type.
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setFormError("Please select a JPG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }

    // Limit image size to 5 MB.
    if (file.size > 5 * 1024 * 1024) {
      setFormError("Image size cannot exceed 5 MB.");
      event.target.value = "";
      return;
    }

    // Store the selected image and create its preview.
    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  // Reset image selection and preview.
  const resetImageSelection = () => {
    setSelectedImage(null);
    setImagePreview("");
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

    resetImageSelection();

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

    // Show the existing product image when editing.
    resetImageSelection();
    setImagePreview(product.image);

    setFormError("");
    setSuccessMessage("");
    setShowForm(true);
  };

  // Validate and save a new or updated product.
  const handleSubmit = async (event) => {
    event.preventDefault();

    setFormError("");
    setSuccessMessage("");

    const price = Number(formData.price);
    const stock = Number(formData.stock);

    // Validate required product information.
    if (
      !formData.title.trim() ||
      !formData.description.trim() ||
      !formData.category.trim() ||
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

    // A new product must have an image selected.
    // An existing product can keep its current image.
    if (!selectedImage && !formData.image) {
      setFormError("Please select a product image.");
      return;
    }

    setSaving(true);

    try {
      let imageUrl = formData.image;

      // Upload the selected image to Cloudinary when a new file is chosen.
      if (selectedImage) {
        imageUrl = await uploadProductImage(selectedImage);
      }

      // Prepare product information using frontend property names.
      const productData = {
        ...formData,
        image: imageUrl,
        price,
        stock,
      };

      if (editingProduct) {
        // Preserve the existing product ID when updating.
        const updatedProduct = {
          ...editingProduct,
          ...productData,
        };

        // Update the product in SQL Server.
        const savedProduct = await updateProduct(updatedProduct);

        // Update the product in React state.
        setProducts((previousProducts) =>
          previousProducts.map((product) =>
            product.id === savedProduct.id
              ? savedProduct
              : product,
          ),
        );

        setSuccessMessage("Product updated successfully!");
      } else {
        // Create the product after the image has been uploaded.
        // SQL Server generates the product ID.
        const savedProduct = await createProduct(productData);

        // Add the new product to React state.
        setProducts((previousProducts) => [
          ...previousProducts,
          savedProduct,
        ]);

        setSuccessMessage("Product added successfully!");
      }

      setShowForm(false);
      setEditingProduct(null);
      resetImageSelection();
    } catch (error) {
      console.error("Error saving product:", error);

      setFormError(
        error.response?.data?.title ||
          error.response?.data?.message ||
          error.message ||
          "Unable to save product.",
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete a product from the database after confirmation.
  const handleDelete = async (productId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?",
    );

    if (!confirmed) return;

    try {
      await deleteProduct(productId);

      // Remove the deleted product from React state.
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
    resetImageSelection();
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

            {/* Select and preview product images. */}
            <div className="admin-image-upload">
              <label htmlFor="imageFile">Product Image</label>

              <input
                id="imageFile"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
              />

              {imagePreview && (
                <div className="admin-image-preview">
                  <img
                    src={imagePreview}
                    alt="Product preview"
                    width="150"
                  />
                </div>
              )}

              <small>
                Select a JPG, PNG, or WebP image. Maximum size: 5 MB.
              </small>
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
              <button type="submit" disabled={saving}>
                {saving
                  ? "Uploading and Saving..."
                  : editingProduct
                    ? "Update Product"
                    : "Save Product"}
              </button>

              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
              >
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