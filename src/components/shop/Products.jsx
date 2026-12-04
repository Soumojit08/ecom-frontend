import Sorting from "./Sorting";
import ErrorPage from "@/pages/ErrorPage";
import ProductCard from "../ProductCard";
import { Spinner } from "../ui/spinner";
import { Button } from "../ui/button";

const Products = ({ query, sort, onSort, onPage }) => {
  const { isLoading, isError, error, refetch } = query;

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

  const { data: products, page, pages, total } = query.data;
  return (
    <>
      <Sorting count={total} sort={sort} onSort={onSort} />
      <div className="grid grid-cols-1 gap-3 font-sora md:grid-cols-3 md:gap-4 xl:flex xl:flex-wrap xl:justify-center xl:gap-8">
      {products.length == 0 ? (
        <div className="col-span-full w-full text-center text-muted-foreground">
          No products match your search.
        </div>
      ) : (
        products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            shopLayout
            className="shrink-0 rounded-sm max-xl:max-w-none"
          />
        ))
      )}
      </div>
      {pages > 1 && <nav aria-label="Product pages" className="flex flex-wrap items-center justify-center gap-3 py-4">
        <Button variant="outline" disabled={page <= 1} onClick={() => onPage(page - 1)}>Previous</Button>
        <span className="text-sm tabular-nums">Page {page} of {pages}</span>
        <Button variant="outline" disabled={page >= pages} onClick={() => onPage(page + 1)}>Next</Button>
      </nav>}
    </>
  );
};

export default Products;
