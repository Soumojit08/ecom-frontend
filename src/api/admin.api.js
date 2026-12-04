import axiosInstance from "@/lib/axios";

export const getAdminAccess = async (token, signal) => {
  const response = await axiosInstance.get("/api/auth/admin-access", {
    headers: { Authorization: `Bearer ${token}` },
    signal,
    validateStatus: (status) => status === 204 || status === 403,
  });

  return response.status === 204;
};

export const getAdminOverview = async () => {
  const response = await axiosInstance.get("/api/get-product");
  return response.data?.data ?? [];
};
