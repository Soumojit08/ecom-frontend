import { useState } from "react";
import ShipmentDetails from "@/components/ShipmentDetails";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminOrders } from "@/hooks/useOrders";
import ErrorPage from "@/pages/ErrorPage";

const date = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" });

export default function Delivery() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const { data, isPending, isPlaceholderData, isError, error, refetch } = useAdminOrders(page, search.trim());

  return (
    <main className="mx-auto w-full max-w-5xl space-y-5 p-4 sm:p-6 lg:p-8">
      <h1 className="font-sora text-3xl font-semibold tracking-tight">Deliveries</h1>
      <Input type="search" aria-label="Search order ID or customer" placeholder="Search order ID or customer"
        className="max-w-sm" value={search} onChange={event => { setSearch(event.target.value); setPage(1); }} />
      {isError ? <ErrorPage status={error.response?.status} onRetry={refetch} />
        : isPending || isPlaceholderData ? <Skeleton role="status" aria-label="Loading orders" className="h-24 w-full" />
        : <>
          {data.orders.length ? (
            <Accordion className="rounded-xl border bg-card px-4">
              {data.orders.map(order => (
                <AccordionItem key={order.order_id} value={order.order_id}>
                  <AccordionTrigger className="items-center">
                    <span className="min-w-0 flex-1">
                      <span className="block break-all font-semibold">{order.order_id}</span>
                      <span className="text-xs text-muted-foreground">{order.user.name || "Customer"} · {date.format(new Date(order.createdAt))}</span>
                    </span>
                    <span className="text-sm">{order.status}</span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="grid gap-5 py-3 sm:grid-cols-2">
                      <ShipmentDetails status={order.status} address={order.shippingAddress} />
                      <section>
                        <h3 className="mb-2 text-sm font-semibold">Order items</h3>
                        <ul className="divide-y text-sm">
                          {order.orderItems.map(item => <li key={item.id} className="flex justify-between gap-3 py-2">
                            <span>{item.product.name || "Product"}</span><span className="shrink-0">× {item.quantity}</span>
                          </li>)}
                        </ul>
                      </section>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          ) : <p className="rounded-xl border p-6 text-muted-foreground">{search.trim() ? "No matching orders." : "No orders yet."}</p>}
          {(page > 1 || page * 25 < data.total) && <nav aria-label="Delivery pages" className="flex items-center justify-end gap-3">
            <Button variant="outline" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button>
            <span className="text-sm">Page {page}</span>
            <Button variant="outline" disabled={page * 25 >= data.total} onClick={() => setPage(page + 1)}>Next</Button>
          </nav>}
        </>}
    </main>
  );
}
