import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@clerk/react";
import { cancelOrder, getAdminOrders, getOrders } from "@/api/orders.api";
import { cartKeys } from "@/hooks/useCartData";
import axiosInstance from "@/lib/axios";
import toast from "react-hot-toast";

export const orderKeys = {
  all: ["orders"],
  analytics: ["orders", "analytics"],
};

export const useOrders = ({ enabled = true } = {}) => {
  const { sessionId } = useAuth();
  return useQuery({
    queryKey: [...orderKeys.all, "customer", sessionId],
    queryFn: getOrders,
    refetchInterval: 30_000,
    enabled: enabled && Boolean(sessionId),
    retry: 1,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });
};

export const createOrder = async (payload) => {
  const response = await axiosInstance.post("/api/orders", payload);
  return response.data?.data ?? response.data;
};

export const useCancelOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelOrder,
    onSuccess: () => toast.success("Order cancelled"),
    onError: (error) => toast.error(error?.response?.data?.msg ?? "Could not cancel the order"),
    onSettled: () => queryClient.invalidateQueries({ queryKey: orderKeys.all }),
  });
};

export const useCreateOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createOrder,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: orderKeys.all }),
        queryClient.invalidateQueries({ queryKey: cartKeys.all }),
      ]);
      toast.success("Order placed successfully");
    },
    onError: (error) => {
      toast.error(error?.response?.data?.msg ?? "Could not place the order");
    },
  });
};

export const useAdminOrders = (page, search = "") => {
  const { sessionId } = useAuth();
  return useQuery({
    queryKey: [...orderKeys.all, "admin", sessionId, page, search],
    queryFn: ({ signal }) => getAdminOrders(page, search, signal),
    refetchInterval: 30_000,
    placeholderData: (previous, query) => query?.queryKey[2] === sessionId ? previous : undefined,
    enabled: Boolean(sessionId),
    staleTime: 30_000,
    retry: 1,
  });
};
