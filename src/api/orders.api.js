import axiosInstance from "@/lib/axios";

export const getOrders = async () => {
  const response = await axiosInstance.get("/api/orders");
  return response.data?.data ?? [];
};

export const getAdminOrders = async (page, search, signal) => {
  const { data } = await axiosInstance.get("/api/admin/orders", { params: { page, search }, signal });
  return data;
};

export const exportAdminOrders = async () => {
  const { data } = await axiosInstance.get("/api/admin/orders", { params: { format: "csv" }, responseType: "blob" });
  return data;
};

export const updateOrderStatus = ({ orderId, previousStatus, status }) =>
  axiosInstance.patch(`/api/admin/orders/${encodeURIComponent(orderId)}/status`, { previousStatus, status });

export const cancelOrder = (orderId) =>
  axiosInstance.patch(`/api/orders/${encodeURIComponent(orderId)}/cancel`);

