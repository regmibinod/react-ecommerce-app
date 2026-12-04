import { useEffect, useRef, useState } from "react";

import "../styles/adminproducts.css";

import {
  getProducts,
  getCategories,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImage,
} from "../services/productApi";

// Format prices consistently in New Zealand dollars.
const formatPrice = (amount) => {
  const numericAmount = Number(amount);

  return new Intl.NumberFormat("en-NZ", {
    style: "currency",
    currency: "NZD",
  }).format(Number.isFinite(numericAmount) ? numericAmount : 0);
};

function AdminProducts() {
  // Store products and categories retrieved from the database.
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  // Track loading and error states.
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Manage product search and category filtering.
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  // Control the add/edit form.
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  // Reference to the product form for automatic scrolling.
  const formSectionRef = useRef(null);

  // Track whether the component is still mounted.
  const isMounted = useRef(false);

  // Store product information.
  const [formData, setFormData] = useState({
    title: "",
    price: "",
    description: "",
    categoryId: "",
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

  // Fetch products and categories when the page loads.
  useEffect(() => {
    isMounted.current = true;

    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        // Fetch both resources from the backend.
        const [productData, categoryData] = await Promise.all([
          getProducts(),
          getCategories(),
        ]);

        // Validate the API responses before updating state.
        if (!Array.isArray(productData) || !Array.isArray(categoryData)) {
          throw new Error("The server returned an unexpected response.");
        }

        if (isMounted.current) {
          setProducts(productData);
          setCategories(categoryData);
        }
      } catch (error) {
        console.error("Error fetching admin data:", error);

        if (isMounted.current) {
          setError(
            "Failed to load products or categories. Please try again."
          );
        }
      } finally {
        if (isMounted.current) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      isMounted.current = false;
    };
  }, []);

  // Automatically scroll to the form whenever it becomes visible.
  useEffect(() => {
    if (!showForm) return;

    // Wait until React has rendered the form before scrolling.
    const scrollTimer = setTimeout(() => {
      formSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);

    // Clean up the timer if the component changes or unmounts.
    return () => clearTimeout(scrollTimer);
  }, [showForm, editingProduct]);

  // Release previous preview URLs to avoid unnecessary memory usage.
  useEffect(() => {
    return () => {
      if (imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // Update normal form fields when the user changes them.
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    setFormError("");
  };

  // Handle image selection and create a local preview.
  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setFormError("");

    // Only allow supported image formats.
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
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
      categoryId: "",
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

    // Find the category ID if an older product has no CategoryId.
    const matchingCategory = categories.find(
      (category) =>
        String(category.name || "").toLowerCase() ===
        String(product.category || "").toLowerCase()
    );

    setFormData({
      title: product.title || "",
      price: String(product.price ?? ""),
      description: product.description || "",
      categoryId: String(
        product.categoryId ?? matchingCategory?.id ?? ""
      ),
      image: product.image || "",
      stock: String(product.stock ?? 10),
    });

    // Show the existing product image when editing.
    resetImageSelection();
    setImagePreview(product.image || "");

    setFormError("");
    setSuccessMessage("");
    setShowForm(true);
  };

  // Validate and save a new or updated product.
  const handleSubmit = async (event) => {
    event.preventDefault();

    setFormError("");
    setSuccessMessage("");

    const title = formData.title.trim();
    const description = formData.description.trim();
    const categoryId = Number(formData.categoryId);

    const price = Number(formData.price);
    const stock = Number(formData.stock);

    // Validate the product name.
    if (!title) {
      setFormError("Product name is required.");
      return;
    }

    if (title.length > 100) {
      setFormError("Product name cannot exceed 100 characters.");
      return;
    }

    // Validate the product description.
    if (!description) {
      setFormError("Product description is required.");
      return;
    }

    if (description.length > 1000) {
      setFormError("Description cannot exceed 1000 characters.");
      return;
    }

    // Validate the selected category.
    if (
      !formData.categoryId ||
      !Number.isInteger(categoryId) ||
      categoryId <= 0 ||
      !categories.some((category) => category.id === categoryId)
    ) {
      setFormError("Please select a valid product category.");
      return;
    }

    // Price must be a valid number greater than zero.
    if (
      formData.price.trim() === "" ||
      !Number.isFinite(price) ||
      price <= 0
    ) {
      setFormError("Product price must be greater than zero.");
      return;
    }

    // Stock must be a non-negative whole number.
    if (
      formData.stock.trim() === "" ||
      !Number.isSafeInteger(stock) ||
      stock < 0
    ) {
      setFormError(
        "Stock quantity must be a non-negative whole number."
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

      // Prepare validated product information.
      const productData = {
        ...formData,
        title,
        description,
        categoryId,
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
        if (isMounted.current) {
          setProducts((previousProducts) =>
            previousProducts.map((product) =>
              product.id === savedProduct.id
                ? savedProduct
                : product
            )
          );

          setSuccessMessage("Product updated successfully!");
        }
      } else {
        // Create the product after the image has been uploaded.
        // SQL Server generates the product ID.
        const savedProduct = await createProduct(productData);

        // Add the new product to React state.
        if (isMounted.current) {
          setProducts((previousProducts) => [
            ...previousProducts,
            savedProduct,
          ]);

          setSuccessMessage("Product added successfully!");
        }
      }

      if (isMounted.current) {
        setShowForm(false);
        setEditingProduct(null);
        resetImageSelection();
      }
    } catch (error) {
      console.error("Error saving product:", error);

      if (isMounted.current) {
        setFormError(
          error.response?.data?.title ||
            error.response?.data?.message ||
            error.message ||
            "Unable to save product."
        );
      }
    } finally {
      if (isMounted.current) {
        setSaving(false);
      }
    }
  };

  // Delete a product from the database after confirmation.
  const handleDelete = async (productId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    try {
      await deleteProduct(productId);

      // Remove the deleted product from React state.
      if (isMounted.current) {
        setProducts((previousProducts) =>
          previousProducts.filter(
            (product) => product.id !== productId
          )
        );

        setSuccessMessage("Product deleted successfully!");
        setFormError("");
      }
    } catch (error) {
      console.error("Error deleting product:", error);

      if (isMounted.current) {
        setFormError(
          error.response?.data?.title ||
            error.response?.data?.message ||
            error.message ||
            "Unable to delete product."
        );
      }
    }
  };

  // Close the product form.
  const handleCancel = () => {
    setShowForm(false);
    setEditingProduct(null);
    resetImageSelection();
    setFormError("");
  };

  // Apply search and category filters.
  const filteredProducts = products.filter((product) => {
    const productTitle = String(product.title || "").toLowerCase();
    const searchTerm = search.trim().toLowerCase();

    const matchesSearch = productTitle.includes(searchTerm);

    const matchesCategory =
      selectedCategory === "all" ||
      String(product.categoryId) === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // Display loading state.
  if (loading) {
    return (
      <main className="admin-products-page">
        <p role="status">Loading products and categories...</p>
      </main>
    );
  }

  // Display error state.
  if (error) {
    return (
      <main className="admin-products-page">
        <p role="alert">{error}</p>

        <button
          type="button"
          onClick={() => window.location.reload()}
        >
          Reload Page
        </button>
      </main>
    );
  }

  return (
    <main className="admin-products-page">
      <header className="admin-products-header">
        <div>
          <h1>Product Management</h1>
          <p>Manage your store products from one place.</p>
        </div>

        <button
          type="button"
          onClick={handleAddClick}
        >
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
        <section
          ref={formSectionRef}
          className="admin-product-form-section"
          style={{ scrollMarginTop: "100px" }}
        >
          <h2>
            {editingProduct
              ? `Editing Product: ${editingProduct.title}`
              : "Add New Product"}
          </h2>

          {editingProduct && (
            <p className="admin-editing-notice" role="status">
              You are currently editing this product. Make your changes
              and select Update Product to save them.
            </p>
          )}

          <form onSubmit={handleSubmit}>
            <div>
              <label htmlFor="title">Product Name</label>

              <input
                id="title"
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                maxLength="100"
                required
              />
            </div>

            <div>
              <label htmlFor="price">Price (NZD)</label>

              <input
                id="price"
                type="number"
                name="price"
                min="0.01"
                step="0.01"
                value={formData.price}
                onChange={handleChange}
                required
              />
            </div>

            {/* Select a category from the database. */}
            <div>
              <label htmlFor="categoryId">Category</label>

              <select
                id="categoryId"
                name="categoryId"
                value={formData.categoryId}
                onChange={handleChange}
                required
              >
                <option value="">Select a category</option>

                {categories.map((category) => (
                  <option
                    key={category.id}
                    value={category.id}
                  >
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Select and preview product images. */}
            <div className="admin-image-upload">
              <label htmlFor="imageFile">Product Image</label>

              <input
                id="imageFile"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                required={!editingProduct}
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
                maxLength="1000"
                rows="4"
                required
              />
            </div>

            <div className="admin-product-form-actions">
              <button
                type="submit"
                disabled={saving}
              >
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
            <option
              key={category.id}
              value={String(category.id)}
            >
              {category.name}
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
                  <th scope="col">Image</th>
                  <th scope="col">Product</th>
                  <th scope="col">Category</th>
                  <th scope="col">Price</th>
                  <th scope="col">Stock</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => {
                  const stock = Number(product.stock ?? 0);

                  return (
                    <tr key={product.id}>
                      <td>
                        <img
                          src={product.image}
                          alt={product.title || "Product"}
                          width="55"
                        />
                      </td>

                      <td>{product.title}</td>

                      <td>{product.category || "Uncategorised"}</td>

                      <td>{formatPrice(product.price)}</td>

                      {/* Display stock status. */}
                      <td>
                        {stock === 0 ? (
                          <span className="stock-out">
                            Out of stock
                          </span>
                        ) : stock <= 5 ? (
                          <span className="stock-low">
                            Low stock ({stock})
                          </span>
                        ) : (
                          <span className="stock-available">
                            {stock} available
                          </span>
                        )}
                      </td>

                      <td>
                        <button
                          type="button"
                          onClick={() => handleEditClick(product)}
                          aria-label={`Edit ${product.title}`}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(product.id)}
                          aria-label={`Delete ${product.title}`}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminProducts;