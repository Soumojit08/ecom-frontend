import { useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import ProductSearch from "@/components/navbar/Search";
import BreadcrumbUse from "@/components/shop/Breadcrumb";
import Products from "@/components/shop/Products";
import Filters from "@/components/shop/Sidebar";
import { Sidebar, SidebarProvider, SidebarContent, SidebarHeader, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { useProducts } from "@/hooks/useProducts";

export default function Shop() {
  const { category } = useParams();
  const [params] = useSearchParams();
  const query = useProducts({ category, search: params.get("search") ?? "" });
  const catalogue = query.data ?? [];
  const [selected, setSelected] = useState({ category: [], brand: [] });
  const [price, setPrice] = useState(null);
  const ceiling = Math.max(100000, ...catalogue.map(item => Math.ceil(Number(item.price) / 1000) * 1000));
  const products = catalogue.filter(item =>
    Object.entries(selected).every(([field, values]) => !values.length || values.includes(item[field])) &&
    (!price || (Number(item.price) >= price[0] && Number(item.price) <= price[1])));
  return (
    <SidebarProvider className="min-h-0">
      <Sidebar collapsible="offcanvas" mobileClassName="shadow-none" className="top-[var(--store-nav-height)] bottom-0 h-auto">
        <SidebarHeader className="flex-row items-center justify-between border-b p-4">
          <h2 className="font-semibold">Filters</h2>
          <SidebarTrigger className="md:hidden" aria-label="Close filters" />
        </SidebarHeader>
        <SidebarContent>
          <Filters catalogue={catalogue} selected={selected} setSelected={setSelected}
            price={price ?? [0, ceiling]} setPrice={setPrice} ceiling={ceiling} />
        </SidebarContent>
      </Sidebar>
      <SidebarInset className="min-w-0">
        <header className="flex items-center gap-3 border-b p-3">
          <SidebarTrigger aria-label="Toggle shop filters" title="Toggle shop filters" />
          <BreadcrumbUse />
        </header>
        <div className="space-y-3 p-3 sm:p-4">
          <ProductSearch className="md:hidden" />
          <Products products={products} query={query} />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
