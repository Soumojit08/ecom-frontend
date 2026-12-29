import { categoryOptions, categorySlug } from "@/data/catalogCategories";
import { useParams, useSearchParams } from "react-router-dom";
import ProductSearch from "@/components/navbar/Search";
import BreadcrumbUse from "@/components/shop/Breadcrumb";
import Products from "@/components/shop/Products";
import Filters from "@/components/shop/Sidebar";
import { Sidebar, SidebarProvider, SidebarContent, SidebarHeader, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { useProducts } from "@/hooks/useProducts";

export default function Shop() {
  const { category } = useParams();
  const [params, setParams] = useSearchParams();
  const filters = new URLSearchParams(params);
  if (category) filters.set("department", categorySlug(category));
  else filters.delete("department");
  const query = useProducts(filters.toString());
  const { facets = {}, ceiling = 100000 } = query.data ?? {};
  const selected = {
    category: categoryOptions(params.getAll("category")),
    driveType: params.getAll("driveType").map(value => value.toUpperCase()),
    brand: params.getAll("brand"),
  };
  const price = [Number(params.get("min") ?? 0), Number(params.get("max") ?? ceiling)];
  function update(changes) {
    const next = new URLSearchParams(params);
    next.delete("page");
    for (const [field, values] of Object.entries(changes)) {
      next.delete(field);
      for (const value of [].concat(values)) next.append(field, value);
    }
    setParams(next);
  }
  return (
    <SidebarProvider className="min-h-0">
      <Sidebar collapsible="offcanvas" mobileClassName="shadow-none" className="top-[var(--store-nav-height)] bottom-0 h-auto">
        <SidebarHeader className="flex-row items-center justify-between border-b p-4">
          <h2 className="font-semibold">Filters</h2>
          <SidebarTrigger className="md:hidden" aria-label="Close filters" />
        </SidebarHeader>
        <SidebarContent>
          <Filters facets={facets} selected={selected} setSelected={fn => update(fn(selected))}
            price={price} setPrice={([min, max]) => update({ min, max })} ceiling={ceiling} />
        </SidebarContent>
      </Sidebar>
      <SidebarInset className="min-w-0">
        <header className="flex items-center gap-3 border-b p-3">
          <SidebarTrigger aria-label="Toggle shop filters" title="Toggle shop filters" />
          <BreadcrumbUse category={category} />
        </header>
        <div className="space-y-3 p-3 sm:p-4">
          <ProductSearch className="md:hidden" />
          <Products query={query} sort={params.get("sort") ?? "featured"} onSort={sort => update({ sort })} onPage={page => { update({ page }); window.scrollTo(0, 0); }} />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
