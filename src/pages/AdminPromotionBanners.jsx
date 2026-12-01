import { useState, useEffect } from "react";

import {
  getPromotionBanners,
  createPromotionBanner,
  updatePromotionBanner,
  deletePromotionBanner,
} from "../services/promotionBannerApi";

import { uploadProductImage } from "../services/productApi";

import "../styles/adminpromotionbanners.css";

const initialFormData = {
  title: "",
  description: "",
  buttonText: "Shop Now",
  buttonLink: "/products",
  isActive: true,
  displayOrder: 1,
};

function AdminPromotionsBanners() {
  const [banners, setBanners] = useState([]);
  const [formData, setFormData] = useState(initialFormData);

  const [editingId, setEditingId] = useState(null);

  const [desktopFile, setDesktopFile] = useState(null);
  const [mobileFile, setMobileFile] = useState(null);

  const [desktopPreview, setDesktopPreview] = useState("");
  const [mobilePreview, setMobilePreview] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch all promotional banners from the backend.
  const fetchBanners = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getPromotionBanners();

      setBanners(data);
    } catch (error) {
      console.error("Failed to fetch promotional banners:", error);

      setError("Unable to load promotional banners.");
    } finally {
      setLoading(false);
    }
  };

  // Load banners when the page first opens.
  useEffect(() => {
    fetchBanners();
  }, []);

  // Handle changes to text and other form fields.
  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]:
        type === "checkbox"
          ? checked
          : name === "displayOrder"
            ? Number(value)
            : value,
    }));
  };

  // Handle desktop image selection.
  const handleDesktopImageChange = (event) => {
    const file = event.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid desktop image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Desktop image must be smaller than 5MB.");
      event.target.value = "";
      return;
    }

    // Release the previous preview URL to avoid memory leaks.
    if (desktopPreview.startsWith("blob:")) {
      URL.revokeObjectURL(desktopPreview);
    }

    setError("");
    setDesktopFile(file);
    setDesktopPreview(URL.createObjectURL(file));
  };

  // Handle mobile image selection.
  const handleMobileImageChange = (event) => {
    const file = event.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid mobile image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Mobile image must be smaller than 5MB.");
      event.target.value = "";
      return;
    }

    // Release the previous preview URL to avoid memory leaks.
    if (mobilePreview.startsWith("blob:")) {
      URL.revokeObjectURL(mobilePreview);
    }

    setError("");
    setMobileFile(file);
    setMobilePreview(URL.createObjectURL(file));
  };

  // Reset the form and image selections.
  const resetForm = () => {
    // Release temporary image preview URLs.
    if (desktopPreview.startsWith("blob:")) {
      URL.revokeObjectURL(desktopPreview);
    }

    if (mobilePreview.startsWith("blob:")) {
      URL.revokeObjectURL(mobilePreview);
    }

    setFormData(initialFormData);

    setEditingId(null);

    setDesktopFile(null);
    setMobileFile(null);

    setDesktopPreview("");
    setMobilePreview("");

    setError("");

    const desktopInput = document.getElementById("desktopImage");
    const mobileInput = document.getElementById("mobileImage");

    if (desktopInput) desktopInput.value = "";
    if (mobileInput) mobileInput.value = "";
  };

  // Load an existing banner into the form for editing.
  const handleEdit = (banner) => {
    setEditingId(banner.id);

    setFormData({
      title: banner.title,
      description: banner.description,
      buttonText: banner.buttonText,
      buttonLink: banner.buttonLink,
      isActive: banner.isActive,
      displayOrder: banner.displayOrder,
    });

    setDesktopFile(null);
    setMobileFile(null);

    setDesktopPreview(banner.desktopImageUrl);
    setMobilePreview(banner.mobileImageUrl);

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Upload selected images and save the banner.
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    // New banners must have both desktop and mobile images.
    if (!editingId && (!desktopFile || !mobileFile)) {
      setError("Please upload both desktop and mobile images.");
      return;
    }

    // Existing banners must retain or receive both images.
    if (!desktopPreview || !mobilePreview) {
      setError("Both desktop and mobile images are required.");
      return;
    }

    try {
      setSaving(true);

      let desktopImageUrl = desktopPreview;
      let mobileImageUrl = mobilePreview;

      // Upload a new desktop image if selected.
      if (desktopFile) {
        desktopImageUrl = await uploadProductImage(desktopFile);
      }

      // Upload a new mobile image if selected.
      if (mobileFile) {
        mobileImageUrl = await uploadProductImage(mobileFile);
      }

      // Prepare the data expected by the backend DTO.
      const bannerData = {
        ...formData,
        desktopImageUrl,
        mobileImageUrl,
      };

      let successMessage = "";

      if (editingId) {
        await updatePromotionBanner(editingId, bannerData);

        successMessage = "Promotional banner updated successfully.";
      } else {
        await createPromotionBanner(bannerData);

        successMessage = "Promotional banner created successfully.";
      }

      // Reset the form before displaying the success message.
      resetForm();

      // Refresh banners from the backend.
      await fetchBanners();

      // Display the success message after refreshing.
      setSuccess(successMessage);
    } catch (error) {
      console.error("Failed to save promotional banner:", error);

      setError(
        error.response?.data?.message ||
          "Unable to save promotional banner. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  // Activate or deactivate a banner.
  const handleToggleStatus = async (banner) => {
    try {
      setError("");
      setSuccess("");

      const updatedBanner = {
        title: banner.title,
        description: banner.description,
        desktopImageUrl: banner.desktopImageUrl,
        mobileImageUrl: banner.mobileImageUrl,
        buttonText: banner.buttonText,
        buttonLink: banner.buttonLink,
        isActive: !banner.isActive,
        displayOrder: banner.displayOrder,
      };

      await updatePromotionBanner(banner.id, updatedBanner);

      setSuccess(
        `Banner ${updatedBanner.isActive ? "activated" : "deactivated"} successfully.`,
      );

      await fetchBanners();
    } catch (error) {
      console.error("Failed to update banner status:", error);

      setError("Unable to update banner status.");
    }
  };

  // Delete a promotional banner.
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this promotional banner?",
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await deletePromotionBanner(id);

      if (editingId === id) {
        resetForm();
      }

      await fetchBanners();

      setSuccess("Promotional banner deleted successfully.");
    } catch (error) {
      console.error("Failed to delete banner:", error);

      setError("Unable to delete promotional banner.");
    }
  };

  return (
    <div className="admin-promotion-container">
      {/* Page heading */}
      <div className="admin-promotion-header">
        <div>
          <span>PROMOTIONAL MANAGEMENT</span>

          <h1>Manage Promotional Banners</h1>

          <p>
            Create and manage desktop and mobile promotions displayed on your
            homepage.
          </p>
        </div>
      </div>

      {/* Add/Edit form */}
      <section className="promotion-form-section">
        <h2>
          {editingId ? "Edit Promotional Banner" : "Add New Promotional Banner"}
        </h2>

        <form onSubmit={handleSubmit}>
          {/* Promotional title */}
          <div className="promotion-form-group">
            <label htmlFor="title">Banner Title *</label>

            <input
              id="title"
              name="title"
              type="text"
              value={formData.title}
              onChange={handleChange}
              maxLength="100"
              required
              placeholder="Example: Summer Mega Sale"
            />
          </div>

          {/* Promotional description */}
          <div className="promotion-form-group">
            <label htmlFor="description">Description</label>

            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              maxLength="500"
              rows="3"
              placeholder="Enter your promotional description..."
            />
          </div>

          {/* Desktop image upload */}
          <div className="promotion-form-group">
            <label htmlFor="desktopImage">
              Desktop Promotional Image *
            </label>

            <input
              id="desktopImage"
              type="file"
              accept="image/*"
              onChange={handleDesktopImageChange}
              required={!editingId}
            />

            {desktopPreview && (
              <div className="promotion-image-preview">
                <p>Desktop Preview</p>

                <img
                  src={desktopPreview}
                  alt="Desktop promotional banner preview"
                />
              </div>
            )}
          </div>

          {/* Mobile image upload */}
          <div className="promotion-form-group">
            <label htmlFor="mobileImage">Mobile Promotional Image *</label>

            <input
              id="mobileImage"
              type="file"
              accept="image/*"
              onChange={handleMobileImageChange}
              required={!editingId}
            />

            {mobilePreview && (
              <div className="promotion-image-preview">
                <p>Mobile Preview</p>

                <img
                  src={mobilePreview}
                  alt="Mobile promotional banner preview"
                />
              </div>
            )}
          </div>

          {/* Button text */}
          <div className="promotion-form-group">
            <label htmlFor="buttonText">Button Text</label>

            <input
              id="buttonText"
              name="buttonText"
              type="text"
              value={formData.buttonText}
              onChange={handleChange}
              maxLength="50"
              placeholder="Shop Now"
            />
          </div>

          {/* Button destination */}
          <div className="promotion-form-group">
            <label htmlFor="buttonLink">Button Link</label>

            <input
              id="buttonLink"
              name="buttonLink"
              type="text"
              value={formData.buttonLink}
              onChange={handleChange}
              maxLength="500"
              placeholder="/products"
            />

            <small>
              Examples: /products, /categories or /products?category=Electronics
            </small>
          </div>

          {/* Display order */}
          <div className="promotion-form-group">
            <label htmlFor="displayOrder">Display Order</label>

            <input
              id="displayOrder"
              name="displayOrder"
              type="number"
              min="1"
              max="100"
              value={formData.displayOrder}
              onChange={handleChange}
              required
            />
          </div>

          {/* Active status */}
          <div className="promotion-checkbox">
            <input
              id="isActive"
              name="isActive"
              type="checkbox"
              checked={formData.isActive}
              onChange={handleChange}
            />

            <label htmlFor="isActive">
              Display this banner on the homepage
            </label>
          </div>

          {/* Success and error messages */}
          {error && <p className="promotion-error">{error}</p>}

          {success && <p className="promotion-success">{success}</p>}

          {/* Form buttons */}
          <div className="promotion-form-actions">
            <button
              type="submit"
              disabled={saving}
              className="promotion-save-button"
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Banner"
                  : "Create Banner"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setSuccess("");
                }}
                className="promotion-cancel-button"
              >
                Cancel Editing
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Existing promotional banners */}
      <section className="promotion-list-section">
        <h2>Existing Promotional Banners</h2>

        {loading ? (
          <p>Loading promotional banners...</p>
        ) : banners.length === 0 ? (
          <p>No promotional banners have been created yet.</p>
        ) : (
          <div className="promotion-table-wrapper">
            <table className="promotion-table">
              <thead>
                <tr>
                  <th>Banner</th>
                  <th>Title</th>
                  <th>Order</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {banners.map((banner) => (
                  <tr key={banner.id}>
                    <td>
                      <img
                        src={banner.desktopImageUrl}
                        alt={banner.title}
                        className="promotion-table-image"
                      />
                    </td>

                    <td>{banner.title}</td>

                    <td>{banner.displayOrder}</td>

                    <td>
                      <span
                        className={
                          banner.isActive
                            ? "promotion-status active"
                            : "promotion-status inactive"
                        }
                      >
                        {banner.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <div className="promotion-table-actions">
                        <button
                          type="button"
                          onClick={() => handleEdit(banner)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleStatus(banner)}
                        >
                          {banner.isActive ? "Deactivate" : "Activate"}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(banner.id)}
                        >
                          Delete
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
    </div>
  );
}

export default AdminPromotionsBanners;