import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { addProduct, getAdminCategories, getAdminProducts, getProductById, getProducts, getProductSuggestions, removeProduct, updateProduct } from "@/api/products.api";
import { orderKeys } from "./useOrders";
import toast from "react-hot-toast";

export const productKeys = {
  all: ["products"],
  list: (filters = {}) => ["products", "list", filters],
  detail: (id) => ["products", "detail", id],
};

export const useProducts = (filters = {}) =>
  useQuery({
    queryKey: productKeys.list(filters),
    queryFn: ({ signal }) => getProducts(filters, signal),
    staleTime: 60_000,
  });

export const useProductById = (id) =>
  useQuery({
    queryKey: productKeys.detail(id),
    enabled: !!id,
    queryFn: () => getProductById(id),
    staleTime: 60_000,
  });

export const useProductSuggestions = (term) => useQuery({
  queryKey: [...productKeys.all, "suggestions", term],
  queryFn: ({ signal }) => getProductSuggestions(term, signal),
  enabled: term.length >= 2,
  staleTime: 60_000,
  retry: false,
});

export const useAdminProducts = (params) =>
  useQuery({
    queryKey: [...productKeys.all, "admin", params],
    queryFn: ({ signal }) => getAdminProducts(params, signal),
  });

export const useAdminCategories = () => useQuery({
  queryKey: [...productKeys.all, "admin-categories"],
  queryFn: getAdminCategories,
  staleTime: 60_000,
});

const useProductMutation = (mutationFn, message) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      toast.success(message);
      return Promise.all([productKeys.all, ["cart"], ["wishlist"], orderKeys.all].map(
        queryKey => queryClient.invalidateQueries({ queryKey }),
      ));
    },
    onError: (error) => toast.error(error.response?.data?.msg ?? "Could not save the catalogue change"),
  });
};

export const useSaveProduct = (id) => useProductMutation(
  id ? (payload) => updateProduct(id, payload) : addProduct,
  id ? "Product updated" : "Product added",
);

export const useRemoveProduct = () => useProductMutation(removeProduct, "Product removed");
