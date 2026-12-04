import { useEffect } from "react";
import { Heart, ShoppingCart } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Show, SignInButton, UserButton } from "@clerk/react";
import { useAuth } from "@clerk/react";
import useWishList from "@/hooks/useWishList";
import { useWishlistData } from "@/hooks/useWishlistData";
import useCart from "@/hooks/useCart";
import { useCartData } from "@/hooks/useCartData";

const Actions = () => {
  const { isLoaded, isSignedIn } = useAuth();
  const itemCount = useCart((state) => state.itemCount);
  const setCart = useCart((state) => state.setCart);
  const clearCart = useCart((state) => state.clearCart);

  const { data: cart } = useCartData({ enabled: isLoaded && isSignedIn });

  const { data: wishlist } = useWishlistData({ enabled: isLoaded && isSignedIn });
  const setWishlist = useWishList(state => state.setWishlist);
  useEffect(() => {
    setWishlist(wishlist ?? []);
  }, [wishlist, setWishlist]);

  useEffect(() => {
    if (cart) setCart(cart);
    else clearCart();
  }, [cart, setCart, clearCart]);

  return (
    <div className="flex shrink-0 items-center gap-6">
      <Link
        to="/wishlist"
        className="flex items-center text-foreground/70 transition-colors hover:text-foreground"
      >
        <Heart size={22} />
      </Link>
      <Link
        to="/cart"
        aria-label={`Shopping cart${itemCount ? `, ${itemCount} items` : ""}`}
        className="relative flex items-center text-foreground/70 transition-colors hover:text-foreground"
      >
        <ShoppingCart size={22} />
        {itemCount > 0 && (
          <Badge className="absolute -right-3.5 -top-3.5 text-[9px] flex rounded-full items-center justify-center ">
            {itemCount > 99 ? "99+" : itemCount}
          </Badge>
        )}
      </Link>

      <Show when="signed-in">
        <UserButton
          afterSignOutUrl="/"
          appearance={{
            elements: {
              avatarBox: "w-10 h-10 rounded-full",
            },
          }}
        />
      </Show>

      <Show when="signed-out">
        <SignInButton mode="modal" forceRedirectUrl="/">
          <Button
            variant="default"
            size="lg"
            className="px-6 font-barlow tracking-wide transition-all duration-150"
          >
            Sign In
          </Button>
        </SignInButton>
      </Show>
    </div>
  );
};

export default Actions;
