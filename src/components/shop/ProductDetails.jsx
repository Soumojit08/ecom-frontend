import { categoryLabel, categorySlug } from "@/data/catalogCategories";
import ProductImage from "@/components/ProductImage";
import ErrorPage from "@/pages/ErrorPage";
import { useState } from "react";
import { Button } from "../ui/button";
import { ChevronRight, Heart, Share2, Minus, Plus, Truck } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Spinner } from "../ui/spinner";
import { useAuth } from "@clerk/react";
import toast from "react-hot-toast";
import { useAddToCart } from "@/hooks/useCartData";
import {
  useAddWishlistItem,

} from "@/hooks/useWishlistData";
import { useProductById } from "@/hooks/useProducts";

const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 });

function formatSpec(value) {
  if (Array.isArray(value)) return value.map(formatSpec).join(", ");
  if (value && typeof value === "object") {
    return Object.entries(value).map(([key, entry]) => key + ": " + formatSpec(entry)).join(", ");
  }
  return String(value ?? "Unavailable");
}

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isLoaded, isSignedIn } = useAuth();
  const [quantity, setQuantity] = useState(1);


  const { data: product, isLoading, isError, error, refetch } = useProductById(id);

  const addToCartMutation = useAddToCart();
  const addToWishlistMutation = useAddWishlistItem();


  const handleAddToWishlist = () => {
    if (!isLoaded || !isSignedIn) {
      toast.error("Please sign in to add items to your wishlist");
      return;
    }

    addToWishlistMutation.mutate(Number(id));
  };

  const handleAddToCart = (redirectToCart = false) => {
    if (!isLoaded || !isSignedIn) {
      toast.error("Please sign in to add items to your cart");
      return;
    }

    addToCartMutation.mutate(
      { productId: Number(id), quantity },
      {
        onSuccess: () => {
          if (redirectToCart) navigate("/cart");
        },
      },
    );
  };

  const increaseQty = () => {
    if (quantity < 10) setQuantity(quantity + 1);
  };

  const decreaseQty = () => {
    if (quantity > 1) setQuantity(quantity - 1);
  };

  if (isLoading) {
    return (
      <div className="w-full h-screen flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (isError) {
    return <ErrorPage status={error?.response?.status ?? 500} onRetry={refetch} />;
  }

  if (!product) return <ErrorPage status={404} />;
  const specs = Object.entries(product.metadata_specs ?? {});
  const categoryName = categoryLabel(product.category);

  async function shareProduct() {
    try {
      if (navigator.share) await navigator.share({ title: product.name, url: window.location.href });
      else {
        await navigator.clipboard.writeText(window.location.href);
        toast.success("Product link copied");
      }
    } catch (error) {
      if (error.name !== "AbortError") toast.error("Could not share the product link");
    }
  }

  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-5 sm:space-y-8 sm:px-6 lg:px-12 lg:py-8">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <Link className="hover:text-primary" to="/">Home</Link><ChevronRight aria-hidden="true" size={14} />
        <Link className="hover:text-primary" to="/shop">Shop</Link>
        {categoryName && <><ChevronRight aria-hidden="true" size={14} />
          <Link className="break-all capitalize hover:text-primary" to={`/shop/${encodeURIComponent(categorySlug(product.category))}`}>{categoryName}</Link></>}
      </nav>

      <div className="grid min-w-0 items-start gap-6 md:grid-cols-2 md:gap-8 lg:gap-12">
        <div className="grid min-w-0 place-items-center rounded-xl border bg-card p-5 sm:p-8 md:sticky md:top-[calc(var(--store-nav-height,4rem)+1rem)]">
          <ProductImage src={product.image_url} alt={product.name || "Product"}
            className="h-[clamp(13rem,65vw,22rem)] w-full object-contain md:h-[clamp(16rem,38vw,32rem)]" />
        </div>

        <section className="min-w-0 space-y-5">
          <header className="space-y-2">
            {product.brand && <p className="break-words text-sm font-medium text-muted-foreground">{product.brand}</p>}
            <h1 className="font-sora text-2xl font-semibold leading-tight tracking-tight [overflow-wrap:anywhere] sm:text-3xl lg:text-4xl">{product.name}</h1>
            <p className="text-sm text-muted-foreground">{product.rating_count > 0 ? `${product.rating_count} ratings` : "No ratings yet"}</p>
          </header>
          <div className="border-y py-4">
            <p className="text-2xl font-semibold tabular-nums sm:text-3xl">{product.price == null ? "Price unavailable" : currency.format(product.price)}</p>
            <p className="text-sm text-muted-foreground">Inclusive of all taxes</p>
          </div>
          <div role="group" aria-label="Quantity" className="flex flex-wrap items-center gap-4">
            <span className="text-sm font-medium">Quantity</span>
            <div className="flex items-center rounded-md border">
              <Button variant="ghost" size="icon" aria-label="Decrease quantity" onClick={decreaseQty} disabled={quantity <= 1}><Minus /></Button>
              <output className="w-8 text-center tabular-nums">{quantity}</output>
              <Button variant="ghost" size="icon" aria-label="Increase quantity" onClick={increaseQty} disabled={quantity >= 10}><Plus /></Button>
            </div>
          </div>
          <div className="grid gap-2 min-[380px]:grid-cols-2">
            <Button size="lg" variant="outline" onClick={() => handleAddToCart()} disabled={addToCartMutation.isPending || !Number(product.price)}>Add to cart</Button>
            <Button size="lg" onClick={() => handleAddToCart(true)} disabled={addToCartMutation.isPending || !Number(product.price)}>Buy now</Button>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="ghost" onClick={handleAddToWishlist} disabled={addToWishlistMutation.isPending}><Heart /> Wishlist</Button>
            <Button variant="ghost" onClick={shareProduct}><Share2 /> Share</Button>
          </div>
          <section className="flex items-start gap-3 rounded-xl border bg-muted/30 p-4">
            <Truck aria-hidden="true" className="size-5 shrink-0 text-primary" />
            <div><h2 className="font-semibold">Delivery</h2>
              <p className="mt-1 text-sm text-muted-foreground">Free delivery on orders of ₹5,000 or more. Delivery is ₹99 below ₹5,000.</p>
            </div>
          </section>
        </section>
      </div>

      <section className="min-w-0 rounded-xl border bg-card p-4 sm:p-6">
        <h2 className="font-sora text-lg font-semibold">Product information</h2>
        <dl className="mt-3 grid gap-x-8 sm:grid-cols-2">
          {[[ "Brand", product.brand ], [ "Category", categoryName ], ...specs].map(([label, value], index) => (
            <div key={index} className="grid min-w-0 gap-1 border-t py-3 text-sm [overflow-wrap:anywhere] lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-medium">{formatSpec(value)}</dd>
            </div>
          ))}
        </dl>
      </section>
    </main>
  );
};

export default ProductDetails;
