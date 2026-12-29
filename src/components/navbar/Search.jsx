import { categorySlug } from "@/data/catalogCategories";
import { useEffect, useId, useState } from "react";
import { Search as SearchIcon } from "lucide-react";
import { useLocation, useSearchParams, useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import ProductImage from "@/components/ProductImage";
import { useProductSuggestions } from "@/hooks/useProducts";

const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

export default function Search({ className = "hidden max-w-md flex-2 md:block" }) {
  const [params] = useSearchParams();
  const location = useLocation();
  return <SearchBox key={location.key} initial={params.get("search") ?? ""} className={className} />;
}

function SearchBox({ initial, className }) {
  const navigate = useNavigate();
  const listId = useId();
  const [value, setValue] = useState(initial);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [debounced, setDebounced] = useState("");
  const term = value.trim().toLowerCase();
  const visible = open && term.length >= 2 && term.length <= 160;
  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => setDebounced(term), 250);
    return () => clearTimeout(timer);
  }, [visible, term]);

  const ready = visible && term === debounced;
  const query = useProductSuggestions(ready ? debounced : "");
  const products = ready ? query.data ?? [] : [];
  const activeId = visible && active >= 0 && active <= products.length ? listId + "-" + active : undefined;
  useEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: "nearest" });
  }, [activeId]);

  function close() {
    setOpen(false);
    setActive(-1);
    setDebounced("");
  }
  function choose(product) {
    close();
    const search = value.trim();
    if (product) navigate(`/shop/${encodeURIComponent(categorySlug(product.category) || "product")}/${product.id}`);
    else navigate(search ? "/shop?search=" + encodeURIComponent(search) : "/shop");
  }
  function onKeyDown(event) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Escape") {
      if (visible) event.preventDefault();
      close();
    } else if (term.length >= 2 && ["ArrowDown", "ArrowUp"].includes(event.key)) {
      event.preventDefault();
      setOpen(true);
      const count = products.length + 1;
      setActive(index => event.key === "ArrowDown" ? (index + 1) % count : (index <= 0 ? count - 1 : index - 1));
    } else if (event.key === "Enter" && activeId) {
      event.preventDefault();
      choose(products[active]);
    }
  }
  return (
    <form role="search" className={className}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) close(); }}
      onSubmit={event => { event.preventDefault(); choose(); }}>
      <div className="relative">
        <Input name="search" type="search" role="combobox" aria-label="Search products" autoComplete="off"
          aria-autocomplete="list" aria-expanded={visible} aria-controls={visible ? listId : undefined}
          aria-activedescendant={activeId} value={value} onFocus={() => setOpen(true)} onKeyDown={onKeyDown}
          onChange={event => { setValue(event.target.value); setActive(-1); setOpen(true); }}
          placeholder="Search products" className="h-10 rounded-md bg-background pr-11" />
        <Button type="submit" size="icon-sm" variant="ghost" aria-label="Submit product search"
          className="absolute right-1 top-1/2 -translate-y-1/2 text-muted-foreground"><SearchIcon /></Button>
        {visible && <div className="absolute inset-x-0 top-full z-40 mt-1 max-h-[min(22rem,45dvh)] overflow-y-auto rounded-lg border bg-popover text-sm text-popover-foreground">
          {(!ready || query.isPending || query.isError || !products.length) && <p role="status" className="px-3 py-2 text-muted-foreground">
            {!ready || query.isPending ? "Searching..." : query.isError ? "Suggestions unavailable" : "No matching products"}
          </p>}
          <ul role="listbox" id={listId} aria-label="Product suggestions">
            {products.map((product, index) => (
              <li key={product.id} role="option" id={listId + "-" + index} aria-selected={active === index}
                onMouseDown={event => event.preventDefault()} onClick={() => choose(product)}
                className="flex cursor-pointer items-center gap-2 px-3 py-2 hover:bg-muted aria-selected:bg-primary/10">
                <ProductImage src={product.image_url} alt="" className="size-9 shrink-0 object-contain" />
                <span className="min-w-0 flex-1 break-words">{product.name}</span>
                <span className="shrink-0 text-xs tabular-nums">{currency.format(product.price)}</span>
              </li>
            ))}
            <li role="option" id={listId + "-" + products.length} aria-selected={active === products.length}
              onMouseDown={event => event.preventDefault()} onClick={() => choose()}
              className="cursor-pointer border-t px-3 py-2 font-medium text-primary hover:bg-muted aria-selected:bg-primary/10">View all results</li>
          </ul>
        </div>}
      </div>
    </form>
  );
}
