import { Link } from "react-router-dom";
import { Button } from "./ui/button";
import { ArrowRight } from "lucide-react";
import categories from "@/data/categories";
import CategoryCard from "./CategoryCard";

const Categories = () => {
  const products = categories.map((product) => product);

  return (
    <section className="mt-10 px-4 sm:px-6 lg:px-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 sm:mb-10">
        <h1 className="text-2xl font-barlow font-medium">Shop By Category</h1>
        <Button
          variant="default"
          size="lg"
          nativeButton={false}
          render={<Link to="/shop" />}
          className="transition-all duration-150 font-barlow tracking-wide"
        >
          Show Categories
          <span>
            <ArrowRight />
          </span>
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 max-w-5xl w-full mx-auto">
        {products.map((product) => (
          <CategoryCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
};

export default Categories;
