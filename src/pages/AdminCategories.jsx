import { useEffect, useRef, useState } from "react";

import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  uploadProductImage,
} from "../services/productApi";

import "../styles/admincategories.css";

function AdminCategories() {
  // Store all categories retrieved from the database.
  const [categories, setCategories] = useState([]);

  // Track loading and error states.
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Control the category form.
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  // Reference to the category form for automatic scrolling.
  const formSectionRef = useRef(null);

  // Reference to the image input.
  const imageInputRef = useRef(null);

  // Track whether the component is still mounted.
  const isMounted = useRef(false);

  // Store category form values.
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    imageUrl: "",
  });

  // Store the selected image and preview.
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  // Track form submission.
  const [saving, setSaving] = useState(false);

  // Track deletion requests.
  const [deletingCategoryId, setDeletingCategoryId] = useState(null);

  // Display success and validation messages.
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Retrieve categories from the backend.
  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getCategories();

      // Make sure the backend returned an array.
      if (!Array.isArray(data)) {
        throw new Error("The server returned an unexpected response.");
      }

      if (isMounted.current) {
        setCategories(data);
      }
    } catch (err) {
      console.error("Error fetching categories:", err);

      if (isMounted.current) {
        setError(
          err.response?.data?.message ||
            err.response?.data?.title ||
            "Failed to load categories. Please try again."
        );
      }
    } finally {
      if (isMounted.current) {
        setLoading(false);
      }
    }
  };

  // Load categories when the component first renders.
  useEffect(() => {
    isMounted.current = true;

    fetchCategories();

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

    // Clean up the timer when necessary.
    return () => clearTimeout(scrollTimer);
  }, [showForm, editingCategory]);

  // Release temporary image preview URLs when they change or unmount.
  useEffect(() => {
    return () => {
      if (imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // Update form values when the user types.
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFormError("");
  };

  // Handle category image selection.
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
      setFormError("Image size must not exceed 5 MB.");
      event.target.value = "";
      return;
    }

    // Store the selected image and create a temporary preview.
    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  // Clear the selected image and preview.
  const resetImageSelection = () => {
    setSelectedImage(null);
    setImagePreview("");

    // Clear the file input so the same image can be selected again.
    if (imageInputRef.current) {
      imageInputRef.current.value = "";
    }
  };

  // Reset the form and close it.
  const resetForm = () => {
    resetImageSelection();

    setFormData({
      name: "",
      description: "",
      imageUrl: "",
    });

    setEditingCategory(null);
    setShowForm(false);
    setFormError("");
  };

  // Open the form to create a new category.
  const handleAddClick = () => {
    if (saving) return;

    resetForm();

    setSuccessMessage("");
    setShowForm(true);
  };

  // Open the form with existing category information.
  const handleEditClick = (category) => {
    if (saving) return;

    resetImageSelection();

    setEditingCategory(category);

    setFormData({
      name: category.name || "",
      description: category.description || "",
      imageUrl: category.imageUrl || "",
    });

    setFormError("");
    setSuccessMessage("");
    setShowForm(true);
  };

  // Create or update a category.
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving) return;

    setFormError("");
    setSuccessMessage("");

    const name = formData.name.trim();
    const description = formData.description.trim();

    // Validate the category name.
    if (!name) {
      setFormError("Category name is required.");
      return;
    }

    if (name.length > 50) {
      setFormError("Category name cannot exceed 50 characters.");
      return;
    }

    // Validate the category description.
    if (description.length > 500) {
      setFormError("Description cannot exceed 500 characters.");
      return;
    }

    try {
      setSaving(true);

      let imageUrl = formData.imageUrl;

      // Upload a newly selected image to Cloudinary.
      if (selectedImage) {
        imageUrl = await uploadProductImage(selectedImage);

        if (!imageUrl || typeof imageUrl !== "string") {
          throw new Error("Image upload failed. Please try again.");
        }
      }

      // Prepare the category data for the backend.
      const categoryData = {
        name,
        description,
        imageUrl: imageUrl || "",
      };

      if (editingCategory) {
        // Update the existing category.
        await updateCategory(editingCategory.id, categoryData);
      } else {
        // Create a new category.
        await createCategory(categoryData);
      }

      // Refresh categories from SQL Server.
      await fetchCategories();

      if (isMounted.current) {
        setSuccessMessage(
          editingCategory
            ? "Category updated successfully."
            : "Category created successfully."
        );

        // Close and reset the form.
        resetForm();
      }
    } catch (err) {
      console.error("Error saving category:", err);

      if (isMounted.current) {
        // Display backend validation or duplicate-name errors.
        const message =
          err.response?.data?.message ||
          err.response?.data?.title ||
          err.message ||
          "Failed to save category. Please try again.";

        setFormError(message);
      }
    } finally {
      if (isMounted.current) {
        setSaving(false);
      }
    }
  };

  // Delete an existing category.
  const handleDelete = async (category) => {
    if (deletingCategoryId !== null || saving) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`
    );

    if (!confirmed) return;

    setError("");
    setSuccessMessage("");

    try {
      setDeletingCategoryId(category.id);

      await deleteCategory(category.id);

      // Refresh the category list from the backend.
      await fetchCategories();

      if (isMounted.current) {
        setSuccessMessage(
          `"${category.name}" was deleted successfully.`
        );
      }
    } catch (err) {
      console.error("Error deleting category:", err);

      if (isMounted.current) {
        // Handle backend conflicts when products belong to a category.
        const message =
          err.response?.data?.message ||
          err.response?.data?.title ||
          "Failed to delete category. Please try again.";

        setError(message);
      }
    } finally {
      if (isMounted.current) {
        setDeletingCategoryId(null);
      }
    }
  };

  return (
    <main className="admin-categories">
      {/* Page heading */}
      <section className="admin-categories-header">
        <div>
          <span className="admin-categories-eyebrow">
            STORE MANAGEMENT
          </span>

          <h1>Category Management</h1>

          <p>
            Create, update and manage your store product categories.
          </p>
        </div>

        <button
          type="button"
          className="add-category-button"
          onClick={handleAddClick}
          disabled={saving || deletingCategoryId !== null}
        >
          + Add Category
        </button>
      </section>

      {/* Success message */}
      {successMessage && (
        <div
          className="category-success-message"
          role="status"
          aria-live="polite"
        >
          {successMessage}
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="category-error-message" role="alert">
          {error}

          <button
            type="button"
            onClick={fetchCategories}
            disabled={loading}
          >
            {loading ? "Loading..." : "Retry"}
          </button>
        </div>
      )}

      {/* Add and edit category form */}
      {showForm && (
        <section
          ref={formSectionRef}
          className="category-form-section"
          style={{ scrollMarginTop: "100px" }}
        >
          <div className="category-form-heading">
            <div>
              <h2>
                {editingCategory
                  ? `Editing Category: ${editingCategory.name}`
                  : "Add New Category"}
              </h2>

              <p>
                {editingCategory
                  ? "You are currently editing this category. Make your changes and select Update Category to save them."
                  : "Enter the category details below."}
              </p>
            </div>

            <button
              type="button"
              className="category-close-button"
              onClick={resetForm}
              disabled={saving}
              aria-label="Close category form"
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Category name */}
            <div className="category-form-group">
              <label htmlFor="categoryName">
                Category Name *
              </label>

              <input
                id="categoryName"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Jewellery"
                maxLength={50}
                required
                disabled={saving}
              />
            </div>

            {/* Category description */}
            <div className="category-form-group">
              <label htmlFor="categoryDescription">
                Description
              </label>

              <textarea
                id="categoryDescription"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe this product category..."
                maxLength={500}
                rows={4}
                disabled={saving}
              />
            </div>

            {/* Category image */}
            <div className="category-form-group">
              <label htmlFor="categoryImage">
                Category Image
              </label>

              <input
                ref={imageInputRef}
                id="categoryImage"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                disabled={saving}
              />

              <small>
                Select a JPG, PNG, or WebP image up to 5 MB.
                It will be uploaded to Cloudinary.
              </small>
            </div>

            {/* Image preview */}
            {imagePreview && (
              <div className="category-image-preview">
                <img
                  src={imagePreview}
                  alt="Selected category preview"
                />

                <button
                  type="button"
                  onClick={resetImageSelection}
                  disabled={saving}
                >
                  Remove Selected Image
                </button>
              </div>
            )}

            {/* Existing image preview when editing */}
            {!imagePreview && formData.imageUrl && (
              <div className="category-image-preview">
                <img
                  src={formData.imageUrl}
                  alt="Current category"
                />

                <span>Current category image</span>
              </div>
            )}

            {/* Form error */}
            {formError && (
              <div className="category-error-message" role="alert">
                {formError}
              </div>
            )}

            {/* Form actions */}
            <div className="category-form-actions">
              <button
                type="button"
                className="category-cancel-button"
                onClick={resetForm}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="category-save-button"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingCategory
                    ? "Update Category"
                    : "Create Category"}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Category list */}
      <section className="category-list-section">
        <div className="category-list-heading">
          <div>
            <h2>All Categories</h2>

            <p>
              Manage the categories available in your store.
            </p>
          </div>

          <span className="category-count">
            {categories.length} Categories
          </span>
        </div>

        {loading ? (
          <div
            className="category-loading"
            role="status"
            aria-live="polite"
          >
            Loading categories...
          </div>
        ) : categories.length === 0 ? (
          <div className="category-empty-state">
            <h3>No categories found</h3>

            <p>
              Start by creating your first product category.
            </p>
          </div>
        ) : (
          <div className="category-table-wrapper">
            <table className="category-table">
              <thead>
                <tr>
                  <th scope="col">Image</th>
                  <th scope="col">Category Name</th>
                  <th scope="col">Description</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>

              <tbody>
                {categories.map((category) => (
                  <tr key={category.id}>
                    <td>
                      {category.imageUrl ? (
                        <img
                          src={category.imageUrl}
                          alt={category.name}
                          className="category-table-image"
                        />
                      ) : (
                        <div className="category-no-image">
                          No Image
                        </div>
                      )}
                    </td>

                    <td className="category-name-cell">
                      {category.name}
                    </td>

                    <td className="category-description-cell">
                      {category.description || "No description"}
                    </td>

                    <td>
                      <div className="category-action-buttons">
                        <button
                          type="button"
                          className="category-edit-button"
                          onClick={() => handleEditClick(category)}
                          disabled={
                            saving || deletingCategoryId !== null
                          }
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="category-delete-button"
                          onClick={() => handleDelete(category)}
                          disabled={
                            saving || deletingCategoryId !== null
                          }
                        >
                          {deletingCategoryId === category.id
                            ? "Deleting..."
                            : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminCategories;