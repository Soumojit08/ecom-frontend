import { categoryLabel } from "@/data/catalogCategories";
import { useState } from "react";
import { ArrowUpDown, Plus, Search } from "lucide-react";
import ErrorPage from "@/pages/ErrorPage";
import ProductTable from "@/components/admin/ProductTable";
import AddProduct from "@/components/admin/AddProduct";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import {
  useAdminCategories,
  useAdminProducts,
  useRemoveProduct,
} from "@/hooks/useProducts";

const sortOptions = [
  { field: "id", direction: "desc", label: "By Relevance" },
  { field: "price", direction: "asc", label: "Price: Low to High" },
  { field: "price", direction: "desc", label: "Price: High to Low" },
  { field: "rating_count", direction: "desc", label: "Most ratings" },
  { field: "rating_count", direction: "asc", label: "Fewest ratings" },
];

const Products = ({ onAdd }) => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState(sortOptions[0]);
  const categories = useAdminCategories();

  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);
  const { data, isLoading, isError, error, refetch } = useAdminProducts({
    page,
    sort: sort.field,
    direction: sort.direction,
    search: search.trim(),
    category,
  });
  const removal = useRemoveProduct();
  const total = data?.total ?? 0;

  if (editing)
    return (
      <AddProduct
        key={editing.id}
        product={editing}
        onClose={() => setEditing(null)}
      />
    );

  function confirmRemoval() {
    removal.mutate(removing.id, {
      onSuccess: () => {
        setRemoving(null);
        if (data.products.length === 1 && page > 1) setPage(page - 1);
      },
    });
  }

  return (
    <section className="mx-auto w-full max-w-7xl space-y-5 p-4 sm:p-6 lg:p-8">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-sora text-2xl font-semibold tracking-tight">
            Products
          </h1>
          <p className="text-sm text-muted-foreground mt-2">
            Manage your products, add new ones, and edit or remove existing
            products.
          </p>
        </div>
        <Button className="rounded-sm" onClick={onAdd}>
          <Plus /> Add product
        </Button>
      </header>
      <div className="overflow-hidden rounded-sm border bg-card shadow-sm">
        <div className="flex flex-wrap items-center gap-3 border-b p-3 sm:p-4">
          <div className="relative min-w-44 flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              aria-label="Search products by name or brand"
              placeholder="Search by name or brand"
              className="rounded-sm pl-9"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
            />
          </div>
          <select
            aria-label="Filter by category"
            className="h-9 max-w-full rounded-sm border border-input bg-background px-3 text-sm"
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              setPage(1);
            }}
          >
            <option value="">All categories</option>
            {categories.data?.map((item) => (
              <option key={item} value={item}>
                {categoryLabel(item)}
              </option>
            ))}
          </select>
          {categories.isError && (
            <Button
              variant="outline"
              className="rounded-sm"
              onClick={() => categories.refetch()}
            >
              Retry categories
            </Button>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="outline" className="rounded-sm" />}
            >
              <ArrowUpDown /> Sort: {sort.label}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="rounded-sm">
              <DropdownMenuRadioGroup
                value={sort.label}
                onValueChange={(label) => {
                  setSort(sortOptions.find((option) => option.label === label));
                  setPage(1);
                }}
              >
                {sortOptions.map(({ label }) => (
                  <DropdownMenuRadioItem key={label} value={label}>
                    {label}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        {isLoading ? (
          <div className="flex h-52 items-center justify-center">
            <Spinner />
          </div>
        ) : isError ? (
          <ErrorPage
            status={error?.response?.status ?? 500}
            onRetry={refetch}
          />
        ) : (
          <>
            <ProductTable
              products={data.products}
              sort={sort}
              onEdit={setEditing}
              onRemove={setRemoving}
            />
            <footer className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3 text-sm">
              <span className="text-muted-foreground">
                {total.toLocaleString("en-IN")} products
              </span>
              <div className="flex items-center gap-3">
                <Button
                  className="rounded-sm"
                  variant="outline"
                  size="sm"
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                >
                  Previous
                </Button>
                <span className="tabular-nums">Page {page}</span>
                <Button
                  className="rounded-sm"
                  variant="outline"
                  size="sm"
                  disabled={page * 20 >= total}
                  onClick={() => setPage(page + 1)}
                >
                  Next
                </Button>
              </div>
            </footer>
          </>
        )}
      </div>
      <Sheet
        open={Boolean(removing)}
        onOpenChange={(open) => {
          if (!open && !removal.isPending) setRemoving(null);
        }}
      >
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Remove product?</SheetTitle>
            <SheetDescription>
              Removing {removing?.name} takes it out of the shop, carts and
              wishlists. Past orders keep their product record.
            </SheetDescription>
          </SheetHeader>
          <SheetFooter>
            <Button
              className="rounded-sm"
              variant="destructive"
              disabled={removal.isPending}
              onClick={confirmRemoval}
            >
              {removal.isPending ? "Removing…" : "Remove product"}
            </Button>
            <Button
              className="rounded-sm"
              variant="outline"
              disabled={removal.isPending}
              onClick={() => setRemoving(null)}
            >
              Cancel
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </section>
  );
};

export default Products;
