import api from "./api";

// =========================================
// Product Data Formatting
// =========================================

// Convert backend product properties into the format expected by React.
const formatProduct = (product) => ({
  id: product.id,
  title: product.name,
  description: product.description,
  price: product.price,
  stock: product.stockQuantity,
  image: product.imageUrl,
  category: product.category,
  categoryId: product.categoryId,
});

// Convert React product properties into the format expected by the backend.
const formatProductForApi = (product) => ({
  name: product.title,
  description: product.description,
  price: Number(product.price),
  stockQuantity: Number(product.stock),
  imageUrl: product.image,
  categoryId: Number(product.categoryId),
});

// =========================================
// Product API Operations
// =========================================

// Retrieve all products from the ASP.NET Core API.
export const getProducts = async () => {
  const response = await api.get("/Products");

  return response.data.map(formatProduct);
};

// Retrieve one product using its ID.
export const getProductById = async (id) => {
  const response = await api.get(`/Products/${id}`);

  return formatProduct(response.data);
};

// Create a new product in the SQL Server database.
export const createProduct = async (product) => {
  const response = await api.post("/Products", formatProductForApi(product));

  return formatProduct(response.data);
};

// Update an existing product in the SQL Server database.
export const updateProduct = async (product) => {
  // Send the updated product information to the backend.
  await api.put(
    `/Products/${product.id}`,
    formatProductForApi(product),
  );

  // The backend returns 204 No Content after a successful update.
  // Retrieve the updated product to get its latest information.
  return await getProductById(product.id);
};

// Delete a product from the SQL Server database.
export const deleteProduct = async (productId) => {
  await api.delete(`/Products/${productId}`);
};

// =========================================
// Product Image Upload
// =========================================

// Upload a product image to the ASP.NET Core API.
export const uploadProductImage = async (imageFile) => {
  // FormData allows us to send files using multipart/form-data.
  const formData = new FormData();

  // The field name must match the backend parameter name: file.
  formData.append("file", imageFile);

  // Send the image to the backend upload endpoint.
  const response = await api.post("/ImageUpload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  // Return the Cloudinary image URL.
  return response.data.imageUrl;
};

// =========================================
// Category API Operations
// =========================================

// Retrieve all categories from the ASP.NET Core API.
export const getCategories = async () => {
  const response = await api.get("/Categories");

  return response.data;
};

// Create a new category in the SQL Server database.
export const createCategory = async (category) => {
  const response = await api.post("/Categories", category);

  return response.data;
};

// Update an existing category in the SQL Server database.
export const updateCategory = async (id, category) => {
  const response = await api.put(`/Categories/${id}`, category);

  return response.data;
};

// Delete a category from the SQL Server database.
export const deleteCategory = async (id) => {
  await api.delete(`/Categories/${id}`);
};