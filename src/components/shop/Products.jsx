import ErrorPage from "@/pages/ErrorPage";
import ProductCard from "../ProductCard";
import { Spinner } from "../ui/spinner";
import { useProducts } from "@/hooks/useProducts";

const Products = ({ category, search }) => {
  const {
    data: products = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useProducts({ category, search });

  if (isLoading) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (isError) {
    return <ErrorPage status={error?.response?.status ?? 500} onRetry={refetch} />;
  }

  return (
    <div className="h-full w-full flex flex-wrap gap-8 justify-center items-start font-sora">
      {products.length == 0 ? (
        <div className="w-full h-full flex items-center justify-center text-muted-foreground">
          No products match your search.
        </div>
      ) : (
        products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            className="shrink-0 rounded-sm"
          />
        ))
      )}
    </div>
  );
};

export default Products;
