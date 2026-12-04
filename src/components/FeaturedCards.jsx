import ProductCard from "./ProductCard";
import { Button } from "./ui/button";
import { ArrowRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { Skeleton } from "./ui/skeleton";
import { Link } from "react-router-dom";

const FeaturedCards = () => {
  const { data: products, isPending, isError, refetch } = useQuery({
    queryKey: ["products", "top-purchased"],
    queryFn: async ({ signal }) => (await api.get("/api/get-product/top-purchased", { signal })).data.data,
  });

  return (
    <section className="px-12">
      <div id="heading" className="flex justify-between items-center mb-10">
        <h2 className="text-2xl font-barlow font-medium">Best sellers</h2>
        <Button
          variant="default"
          size="lg"
          nativeButton={false}
          render={<Link to="/shop" />}
          className="transition-all duration-150 font-barlow tracking-wide"
        >
          View More
          <span>
            <ArrowRight />
          </span>
        </Button>
      </div>
      <div className="flex flex-wrap items-center justify-evenly">
        {isPending ? <Skeleton className="h-72 w-full max-w-xs" aria-label="Loading featured product" />
          : isError ? <div role="alert">Could not load the featured product. <Button variant="ghost" onClick={() => refetch()}>Retry</Button></div>
          : products?.length ? products.map(product => <ProductCard key={product.id} product={product} />)
          : <p className="text-sm text-muted-foreground">No best sellers available yet.</p>}
      </div>
    </section>
  );
};

export default FeaturedCards;
