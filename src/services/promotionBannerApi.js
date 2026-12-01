import api from "./api";

// Retrieve all promotional banners for the admin dashboard.
export const getPromotionBanners = async () => {
  const response = await api.get("/PromotionBanners");
  return response.data;
};

// Retrieve only active banners for the customer homepage.
export const getActivePromotionBanners = async () => {
  const response = await api.get("/PromotionBanners/active");
  return response.data;
};

// Retrieve one promotional banner by ID.
export const getPromotionBannerById = async (id) => {
  const response = await api.get(`/PromotionBanners/${id}`);
  return response.data;
};

// Create a new promotional banner.
export const createPromotionBanner = async (banner) => {
  const response = await api.post("/PromotionBanners", banner);
  return response.data;
};

// Update an existing promotional banner.
export const updatePromotionBanner = async (id, banner) => {
  await api.put(`/PromotionBanners/${id}`, banner);
};

// Delete a promotional banner.
export const deletePromotionBanner = async (id) => {
  await api.delete(`/PromotionBanners/${id}`);
};