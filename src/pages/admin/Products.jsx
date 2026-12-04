import ErrorPage from "@/pages/ErrorPage";
import ProductTable from "@/components/admin/ProductTable";
import { Spinner } from "@/components/ui/spinner";
import { useProducts } from "@/hooks/useProducts";

const Products = () => {
  const { data: products = [], isLoading, isError, error, refetch } = useProducts();

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Products</h1>

      <p className="mt-2 text-muted-foreground">Manage your products here.</p>

      <div className="mt-6 rounded-sm border bg-card">
        {isLoading ? (
          <div className="h-62 mx-auto flex items-center justify-center">
            <Spinner />
          </div>
        ) : isError ? (
          <ErrorPage status={error?.response?.status ?? 500} onRetry={refetch} />
        ) : (
          <ProductTable products={products} />
        )}
      </div>
    </div>
  );
};

export default Products;
