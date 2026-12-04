import { useEffect, useRef, useState } from "react";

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

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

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
  const [processingId, setProcessingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const desktopInputRef = useRef(null);
  const mobileInputRef = useRef(null);
  const isMounted = useRef(false);

  // Release temporary desktop image preview URLs when they change.
  useEffect(() => {
    return () => {
      if (desktopPreview.startsWith("blob:")) {
        URL.revokeObjectURL(desktopPreview);
      }
    };
  }, [desktopPreview]);

  // Release temporary mobile image preview URLs when they change.
  useEffect(() => {
    return () => {
      if (mobilePreview.startsWith("blob:")) {
        URL.revokeObjectURL(mobilePreview);
      }
    };
  }, [mobilePreview]);

  // Track whether the component is still mounted.
  useEffect(() => {
    isMounted.current = true;

    return () => {
      isMounted.current = false;
    };
  }, []);

  // Fetch all promotional banners from the backend.
  const fetchBanners = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getPromotionBanners();

      // Ensure the API returns an array.
      if (!Array.isArray(data)) {
        throw new Error("Invalid promotional banner response.");
      }

      if (isMounted.current) {
        setBanners(data);
      }

      return true;
    } catch (error) {
      console.error("Failed to fetch promotional banners:", error);

      if (isMounted.current) {
        setError("Unable to load promotional banners. Please try again.");
      }

      return false;
    } finally {
      if (isMounted.current) {
        setLoading(false);
      }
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
            ? value === ""
              ? ""
              : Number(value)
            : value,
    }));
  };

  // Validate an uploaded image before accepting it.
  const validateImage = (file, imageType) => {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setError(
        `${imageType} must be a JPG, PNG, or WebP image.`,
      );

      return false;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setError(`${imageType} must be smaller than 5MB.`);

      return false;
    }

    return true;
  };

  // Handle desktop image selection.
  const handleDesktopImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!validateImage(file, "Desktop image")) {
      event.target.value = "";
      return;
    }

    setError("");
    setDesktopFile(file);
    setDesktopPreview(URL.createObjectURL(file));
  };

  // Handle mobile image selection.
  const handleMobileImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!validateImage(file, "Mobile image")) {
      event.target.value = "";
      return;
    }

    setError("");
    setMobileFile(file);
    setMobilePreview(URL.createObjectURL(file));
  };

  // Reset the form and image selections.
  const resetForm = () => {
    setFormData(initialFormData);

    setEditingId(null);

    setDesktopFile(null);
    setMobileFile(null);

    setDesktopPreview("");
    setMobilePreview("");

    // Clear the actual file input values.
    if (desktopInputRef.current) {
      desktopInputRef.current.value = "";
    }

    if (mobileInputRef.current) {
      mobileInputRef.current.value = "";
    }

    setError("");
  };

  // Validate the promotional button destination.
  const validateButtonLink = (link) => {
    const trimmedLink = link.trim();

    if (!trimmedLink) {
      return true;
    }

    // Allow internal application routes.
    if (trimmedLink.startsWith("/") && !trimmedLink.startsWith("//")) {
      return true;
    }

    // Allow only HTTP and HTTPS external destinations.
    try {
      const url = new URL(trimmedLink);

      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  };

  // Load an existing banner into the form for editing.
  const handleEdit = (banner) => {
    if (saving || processingId !== null) return;

    setEditingId(banner.id);

    setFormData({
      title: banner.title || "",
      description: banner.description || "",
      buttonText: banner.buttonText || "",
      buttonLink: banner.buttonLink || "",
      isActive: Boolean(banner.isActive),
      displayOrder: Number(banner.displayOrder) || 1,
    });

    // Existing image URLs are retained unless the user selects replacements.
    setDesktopFile(null);
    setMobileFile(null);

    setDesktopPreview(banner.desktopImageUrl || "");
    setMobilePreview(banner.mobileImageUrl || "");

    setError("");
    setSuccess("");

    if (desktopInputRef.current) {
      desktopInputRef.current.value = "";
    }

    if (mobileInputRef.current) {
      mobileInputRef.current.value = "";
    }

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Validate the form before uploading images.
  const validateForm = () => {
    if (!formData.title.trim()) {
      setError("Please enter a banner title.");
      return false;
    }

    if (formData.title.trim().length > 100) {
      setError("Banner title cannot exceed 100 characters.");
      return false;
    }

    if (formData.description.length > 500) {
      setError("Description cannot exceed 500 characters.");
      return false;
    }

    if (formData.buttonText.length > 50) {
      setError("Button text cannot exceed 50 characters.");
      return false;
    }

    if (formData.buttonLink.length > 500) {
      setError("Button link cannot exceed 500 characters.");
      return false;
    }

    if (!validateButtonLink(formData.buttonLink)) {
      setError(
        "Please enter a valid internal link or an HTTP/HTTPS URL.",
      );
      return false;
    }

    if (
      !Number.isInteger(formData.displayOrder) ||
      formData.displayOrder < 1 ||
      formData.displayOrder > 100
    ) {
      setError("Display order must be a whole number between 1 and 100.");
      return false;
    }

    // New banners must have both desktop and mobile images.
    if (!editingId && (!desktopFile || !mobileFile)) {
      setError("Please upload both desktop and mobile images.");
      return false;
    }

    // Existing banners must retain or receive both images.
    if (!desktopPreview || !mobilePreview) {
      setError("Both desktop and mobile images are required.");
      return false;
    }

    return true;
  };

  // Upload selected images and save the banner.
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving || processingId !== null) return;

    setError("");
    setSuccess("");

    if (!validateForm()) return;

    try {
      setSaving(true);

      let desktopImageUrl = desktopPreview;
      let mobileImageUrl = mobilePreview;

      // Upload a new desktop image if selected.
      if (desktopFile) {
        desktopImageUrl = await uploadProductImage(desktopFile);

        if (!desktopImageUrl) {
          throw new Error("Desktop image upload failed.");
        }
      }

      // Upload a new mobile image if selected.
      if (mobileFile) {
        mobileImageUrl = await uploadProductImage(mobileFile);

        if (!mobileImageUrl) {
          throw new Error("Mobile image upload failed.");
        }
      }

      // Prepare the data expected by the backend DTO.
      const bannerData = {
        ...formData,
        title: formData.title.trim(),
        description: formData.description.trim(),
        buttonText: formData.buttonText.trim(),
        buttonLink: formData.buttonLink.trim(),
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

      // Reset the form after a successful save.
      resetForm();

      // Refresh the list to display the latest backend data.
      const refreshed = await fetchBanners();

      if (isMounted.current) {
        setSuccess(
          refreshed
            ? successMessage
            : `${successMessage} However, the banner list could not refresh.`,
        );
      }
    } catch (error) {
      console.error("Failed to save promotional banner:", error);

      if (isMounted.current) {
        setError(
          error.response?.data?.message ||
            error.message ||
            "Unable to save promotional banner. Please try again.",
        );
      }
    } finally {
      if (isMounted.current) {
        setSaving(false);
      }
    }
  };

  // Activate or deactivate a banner.
  const handleToggleStatus = async (banner) => {
    if (saving || processingId !== null) return;

    try {
      setError("");
      setSuccess("");

      setProcessingId(banner.id);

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

      const refreshed = await fetchBanners();

      if (isMounted.current) {
        setSuccess(
          refreshed
            ? `Banner ${updatedBanner.isActive ? "activated" : "deactivated"} successfully.`
            : "Banner status was updated, but the list could not refresh.",
        );
      }
    } catch (error) {
      console.error("Failed to update banner status:", error);

      if (isMounted.current) {
        setError(
          error.response?.data?.message ||
            "Unable to update banner status.",
        );
      }
    } finally {
      if (isMounted.current) {
        setProcessingId(null);
      }
    }
  };

  // Delete a promotional banner.
  const handleDelete = async (id) => {
    if (saving || processingId !== null) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this promotional banner?",
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      setProcessingId(id);

      await deletePromotionBanner(id);

      // Reset the form if the deleted banner was being edited.
      if (editingId === id) {
        resetForm();
      }

      const refreshed = await fetchBanners();

      if (isMounted.current) {
        setSuccess(
          refreshed
            ? "Promotional banner deleted successfully."
            : "Promotional banner deleted, but the list could not refresh.",
        );
      }
    } catch (error) {
      console.error("Failed to delete banner:", error);

      if (isMounted.current) {
        setError(
          error.response?.data?.message ||
            "Unable to delete promotional banner.",
        );
      }
    } finally {
      if (isMounted.current) {
        setProcessingId(null);
      }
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
              maxLength={100}
              required
              disabled={saving}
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
              maxLength={500}
              rows={3}
              disabled={saving}
              placeholder="Enter your promotional description..."
            />
          </div>

          {/* Desktop image upload */}
          <div className="promotion-form-group">
            <label htmlFor="desktopImage">
              Desktop Promotional Image *
            </label>

            <input
              ref={desktopInputRef}
              id="desktopImage"
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={handleDesktopImageChange}
              required={!editingId}
              disabled={saving}
            />

            <small>JPG, PNG, or WebP. Maximum file size: 5MB.</small>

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
              ref={mobileInputRef}
              id="mobileImage"
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={handleMobileImageChange}
              required={!editingId}
              disabled={saving}
            />

            <small>JPG, PNG, or WebP. Maximum file size: 5MB.</small>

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
              maxLength={50}
              disabled={saving}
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
              maxLength={500}
              disabled={saving}
              placeholder="/products"
            />

            <small>
              Examples: /products, /categories or
              /products?category=Electronics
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
              step="1"
              value={formData.displayOrder}
              onChange={handleChange}
              required
              disabled={saving}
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
              disabled={saving}
            />

            <label htmlFor="isActive">
              Display this banner on the homepage
            </label>
          </div>

          {/* Success and error messages */}
          {error && (
            <p className="promotion-error" role="alert">
              {error}
            </p>
          )}

          {success && (
            <p className="promotion-success" role="status">
              {success}
            </p>
          )}

          {/* Form buttons */}
          <div className="promotion-form-actions">
            <button
              type="submit"
              disabled={saving || processingId !== null}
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
                disabled={saving || processingId !== null}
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
          <p role="status">Loading promotional banners...</p>
        ) : banners.length === 0 ? (
          <p>No promotional banners have been created yet.</p>
        ) : (
          <div className="promotion-table-wrapper">
            <table className="promotion-table">
              <thead>
                <tr>
                  <th scope="col">Banner</th>
                  <th scope="col">Title</th>
                  <th scope="col">Order</th>
                  <th scope="col">Status</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>

              <tbody>
                {banners.map((banner) => (
                  <tr key={banner.id}>
                    <td>
                      <img
                        src={banner.desktopImageUrl}
                        alt={`${banner.title || "Promotional"} banner`}
                        className="promotion-table-image"
                        loading="lazy"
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
                          disabled={saving || processingId !== null}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleStatus(banner)}
                          disabled={saving || processingId !== null}
                        >
                          {processingId === banner.id
                            ? "Processing..."
                            : banner.isActive
                              ? "Deactivate"
                              : "Activate"}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(banner.id)}
                          disabled={saving || processingId !== null}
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