import ErrorPage from "@/pages/ErrorPage";
import ShipmentDetails from "@/components/ShipmentDetails";
import { useMemo, useState } from "react";
import { Package, Search } from "lucide-react";
import { Link } from "react-router-dom";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { useCancelOrder, useOrders } from "@/hooks/useOrders";

/* ---------- helpers ---------- */

const formatPrice = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

const formatDate = (date) =>
  new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(date);

const formatMonth = (date) =>
  new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" }).format(
    date,
  );

// Adjust keys to match your backend status enum (matched case-insensitively).
const STATUS_CONFIG = {
  pending: {
    label: "Order placed",
    badge:
      "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400",
    dot: "bg-amber-500",
  },
  processing: {
    label: "Preparing shipment",
    badge: "border-primary/30 bg-primary/10 text-primary",
    dot: "bg-primary",
  },
  shipped: {
    label: "Shipped",
    badge: "border-chart-4/30 bg-chart-4/10 text-chart-4",
    dot: "bg-chart-4",
  },
  delivered: {
    label: "Delivered",
    badge:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
    dot: "bg-emerald-500",
  },
  cancelled: {
    label: "Cancelled",
    badge: "border-destructive/30 bg-destructive/10 text-destructive",
    dot: "bg-destructive",
  },
};
const STATUS_ORDER = Object.keys(STATUS_CONFIG);

const getStatusConfig = (key) =>
  STATUS_CONFIG[key] ?? {
    label: key ? key.charAt(0).toUpperCase() + key.slice(1) : "Unknown",
    badge: "border-border bg-muted text-muted-foreground",
    dot: "bg-muted-foreground",
  };

const SORTERS = {
  newest: (a, b) => b.timestamp - a.timestamp,
  oldest: (a, b) => a.timestamp - b.timestamp,
  "total-desc": (a, b) => b.totalValue - a.totalValue,
  "total-asc": (a, b) => a.totalValue - b.totalValue,
};

// Derive everything the UI needs once, so rendering/filtering stays cheap.
const normalizeOrder = (order) => {
  const items = order.items ?? [];
  const date = new Date(order.createdAt);
  const status = String(order.status ?? "").trim().toLowerCase();
  return {
    ...order,
    items,
    date,
    timestamp: date.getTime(),
    statusKey: ({ placed: "pending", canceled: "cancelled" })[status] ?? status,
    totalValue: Number(order.total || 0),
    itemCount: items.reduce((n, it) => n + Number(it.quantity || 0), 0),
    searchText: [order.orderId, ...items.map((it) => it.name)]
      .filter(Boolean)
      .join(" ")
      .toLowerCase(),
  };
};

// [{ key, label, orders: [...] }] grouped by month, preserving sort order.
const groupByMonth = (orders) => {
  const groups = [];
  const index = new Map();
  for (const order of orders) {
    const key = `${order.date.getFullYear()}-${order.date.getMonth()}`;
    if (!index.has(key)) {
      const group = { key, label: formatMonth(order.date), orders: [] };
      index.set(key, group);
      groups.push(group);
    }
    index.get(key).orders.push(order);
  }
  return groups;
};

/* ---------- small components ---------- */

const StatusBadge = ({ statusKey }) => {
  const cfg = getStatusConfig(statusKey);
  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1.5 rounded-full px-2.5 py-0.5 font-medium",
        cfg.badge,
      )}
    >
      <span className={cn("size-1.5 rounded-full", cfg.dot)} />
      {cfg.label}
    </Badge>
  );
};

const OrderRow = ({ order }) => {
  const cancellation = useCancelOrder();
  const firstItem = order.items[0]?.name;
  const extra = order.items.length - 1;

  return (
    <AccordionItem
      value={String(order.id)}
      className="overflow-hidden rounded-xl border bg-card last:border-b"
    >
      <AccordionTrigger className="items-start gap-2 px-4 py-4 hover:bg-muted/30 hover:no-underline sm:items-center sm:px-6">
        <span className="hidden size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary sm:grid">
          <Package aria-hidden="true" className="size-5" />
        </span>
        <span className="grid min-w-0 flex-1 gap-3 text-left sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:px-2">
          <span className="grid min-w-0 gap-1">
            <span className="text-xs font-normal text-muted-foreground">
              {formatDate(order.date)} &middot; {order.itemCount}{" "}
              {order.itemCount === 1 ? "item" : "items"}
            </span>
            <span className="truncate font-sora text-base font-semibold">
              {firstItem || "Order details"}
              {extra > 0 && ` + ${extra} more`}
            </span>
            <span className="break-all font-mono text-xs font-normal text-muted-foreground">
              {order.orderId}
            </span>
          </span>
          <span className="flex flex-wrap items-center justify-between gap-2 sm:flex-col sm:items-end">
            <StatusBadge statusKey={order.statusKey} />
            <span className="font-sora font-semibold tabular-nums">
              {formatPrice(order.totalValue)}
            </span>
          </span>
        </span>
      </AccordionTrigger>

      <AccordionContent className="border-t px-4 py-4 sm:px-6">
        <div className="grid min-w-0 gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div className="min-w-0 rounded-lg bg-muted/40 p-4">
            <ShipmentDetails
              status={order.status}
              address={order.shippingAddress}
            />
            {["pending", "processing"].includes(order.statusKey) && (
              <Button
                className="mt-4"
                variant="destructive"
                disabled={cancellation.isPending}
                onClick={() => {
                  if (window.confirm(`Cancel order ${order.orderId}?`)) {
                    cancellation.mutate(order.orderId);
                  }
                }}
              >
                {cancellation.isPending ? "Cancelling…" : "Cancel order"}
              </Button>
            )}
          </div>
          <div className="min-w-0 wrap-anywhere">
            <h3 className="mb-3 font-semibold">Order items</h3>
            <ul className="divide-y">
              {order.items.map((item) => (
                <li
                  key={`${order.id}-${item.productId ?? item.id}`}
                  className="flex items-start justify-between gap-4 py-3 first:pt-0"
                >
                  <div className="min-w-0">
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatPrice(Number(item.price) / item.quantity)} ×{" "}
                      {item.quantity}
                    </p>
                  </div>
                  <p className="shrink-0 font-medium">
                    {formatPrice(item.price)}
                  </p>
                </li>
              ))}
            </ul>
            <Separator className="my-3" />
            <div className="flex items-center justify-between font-semibold">
              <span>Total</span>
              <span className="font-sora">{formatPrice(order.totalValue)}</span>
            </div>
          </div>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
};

const OrdersSkeleton = () => (
  <div className="space-y-6">
    <Skeleton className="h-9 w-48" />
    <Skeleton className="h-10 w-full max-w-md" />
    <div className="space-y-3">
      {[0, 1, 2, 3].map((i) => (
        <Skeleton key={i} className="h-20 w-full" />
      ))}
    </div>
  </div>
);

const Message = ({ title, description, action }) => (
  <div className="mx-auto max-w-xl rounded-lg border bg-card p-10 text-center shadow-sm">
    <h2 className="font-sora text-xl font-semibold">{title}</h2>
    <p className="mt-2 text-sm text-muted-foreground">{description}</p>
    {action && <div className="mt-6">{action}</div>}
  </div>
);

/* ---------- page ---------- */

const Orders = () => {
  const { data, isLoading, isError, error, refetch } = useOrders();

  const [status, setStatus] = useState("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("newest");
  const [open, setOpen] = useState([]);

  const orders = useMemo(() => (data ?? []).map(normalizeOrder), [data]);

  // Tabs: "All" + statuses that actually exist, known ones first.
  const statusTabs = useMemo(() => {
    const counts = orders.reduce((acc, o) => {
      acc[o.statusKey] = (acc[o.statusKey] ?? 0) + 1;
      return acc;
    }, {});
    const keys = Object.keys(counts).sort((a, b) => {
      const ai = STATUS_ORDER.indexOf(a);
      const bi = STATUS_ORDER.indexOf(b);
      return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
    });
    return [
      { key: "all", label: "All", count: orders.length },
      ...keys.map((key) => ({
        key,
        label: getStatusConfig(key).label,
        count: counts[key],
      })),
    ];
  }, [orders]);

  const visibleOrders = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders
      .filter((o) => status === "all" || o.statusKey === status)
      .filter((o) => !q || o.searchText.includes(q))
      .sort(SORTERS[sort]);
  }, [orders, status, query, sort]);

  // Month headings only make sense when sorted by date.
  const groups = useMemo(
    () =>
      sort === "newest" || sort === "oldest"
        ? groupByMonth(visibleOrders)
        : [{ key: "all", label: null, orders: visibleOrders }],
    [visibleOrders, sort],
  );

  const filtersActive = status !== "all" || query.trim() !== "";
  const allOpen =
    visibleOrders.length > 0 && visibleOrders.every(order => open.includes(String(order.id)));

  const clearFilters = () => {
    setStatus("all");
    setQuery("");
  };

  return (
    <main className="min-h-[calc(100vh-5rem)] bg-background px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-4xl">
        {isLoading ? (
          <OrdersSkeleton />
        ) : isError ? (
          <ErrorPage status={error?.response?.status ?? 500} onRetry={refetch} />
        ) : orders.length === 0 ? (
          <Message
            title="No orders yet"
            description="Orders you place will show up here."
            action={
              <Button nativeButton={false} render={<Link to="/shop" />}>Start shopping</Button>
            }
          />
        ) : (
          <div className="space-y-6">
            <div>
              <h1 className="font-sora text-3xl font-semibold">Your orders</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {orders.length} {orders.length === 1 ? "order" : "orders"} in
                total
              </p>
            </div>

            <Tabs value={status} onValueChange={setStatus}>
              <TabsList className="h-auto w-full justify-start overflow-x-auto">
                {statusTabs.map((tab) => (
                  <TabsTrigger key={tab.key} value={tab.key} className="gap-2">
                    {tab.label}
                    <span className="text-xs text-muted-foreground">
                      {tab.count}
                    </span>
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by order ID or product"
                  className="pl-9"
                />
              </div>
              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger className="sm:w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest first</SelectItem>
                  <SelectItem value="oldest">Oldest first</SelectItem>
                  <SelectItem value="total-desc">Total: high to low</SelectItem>
                  <SelectItem value="total-asc">Total: low to high</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <p>
                Showing {visibleOrders.length} of {orders.length}
              </p>
              {visibleOrders.length > 1 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setOpen(
                      allOpen ? [] : visibleOrders.map((o) => String(o.id)),
                    )
                  }
                >
                  {allOpen ? "Collapse all" : "Expand all"}
                </Button>
              )}
            </div>

            {visibleOrders.length === 0 ? (
              <Message
                title="No matching orders"
                description="Try a different search or status."
                action={
                  filtersActive && (
                    <Button variant="outline" onClick={clearFilters}>
                      Clear filters
                    </Button>
                  )
                }
              />
            ) : (
              <Accordion
                multiple
                value={open}
                onValueChange={setOpen}
                className="space-y-8"
              >
                {groups.map((group) => (
                  <section key={group.key} className="space-y-3">
                    {group.label && (
                      <h2 className="text-sm font-medium text-muted-foreground">
                        {group.label}
                      </h2>
                    )}
                    <div className="space-y-3">
                      {group.orders.map((order) => (
                        <OrderRow key={order.id} order={order} />
                      ))}
                    </div>
                  </section>
                ))}
              </Accordion>
            )}
          </div>
        )}
      </div>
    </main>
  );
};

export default Orders;
