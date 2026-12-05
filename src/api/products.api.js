import axiosInstance from "@/lib/axios";

export const getProductSuggestions = async (q, signal) => {
  const { data } = await axiosInstance.get("/api/get-product/suggestions", { params: { q }, signal });
  return data.data;
};

export const getProducts = async (filters, signal) => {
  const params = new URLSearchParams(filters);
  params.set("view", "card");
  const { data } = await axiosInstance.get("/api/get-product", { params, signal });
  return data;
};

export const getProductById = async (id) => {
  const response = await axiosInstance.get(`/api/get-product/${id}`);
  return response.data?.data ?? null;
};

export const addProduct = async (payload) => {
  const response = await axiosInstance.post("/api/add-product", payload, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const getAdminProducts = async (params, signal) => {
  const { data } = await axiosInstance.get("/api/admin/products", { params, signal });
  return data;
};

export const getAdminCategories = async ({ signal }) => {
  const { data } = await axiosInstance.get("/api/admin/products/categories", { signal });
  return data;
};

export const updateProduct = (id, payload) =>
  axiosInstance.put(`/api/admin/products/${id}`, payload);

export const removeProduct = (id) => axiosInstance.delete(`/api/admin/products/${id}`);
