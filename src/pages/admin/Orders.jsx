import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, ChevronDown, CircleCheck, Clock3, Download, RefreshCw, Search } from "lucide-react";
import { orderKeys, useAdminOrders } from "@/hooks/useOrders";
import { exportAdminOrders, updateOrderStatus } from "@/api/orders.api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import ErrorPage from "@/pages/ErrorPage";

const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
const calendarDate = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });
const stages = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

function Overview({ stats }) {
  return (
    <div className="grid gap-3 xl:grid-cols-[minmax(17rem,1fr)_2fr]">
      <Card className="justify-center rounded-xl bg-foreground py-5 text-background">
        <CardContent className="px-5">
          <p className="text-sm opacity-75">Net collected revenue</p>
          <p className="mt-2 font-sora text-2xl font-semibold tabular-nums">
            {stats.netRevenue === null ? "Awaiting reconciliation" : currency.format(stats.netRevenue)}
          </p>
          {stats.unreconciled > 0 && <p className="mt-1 text-xs opacity-75">{stats.unreconciled} awaiting refund history</p>}
        </CardContent>
      </Card>
      <Card className="justify-center rounded-xl">
        <CardContent className="px-5">
          <CardTitle>Fulfillment overview</CardTitle>
          <dl className="mt-3 grid grid-cols-3 gap-y-4 sm:grid-cols-5">
            {stages.map(stage => (
              <div key={stage} className="border-l border-border pl-3 first:border-primary">
                <dt className="text-xs text-muted-foreground">{stage}</dt>
                <dd className="mt-1 text-xl font-semibold tabular-nums">{stats[stage.toLowerCase()].toLocaleString("en-IN")}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}

function Payment({ order }) {
  const method = order.paymentMethod?.trim().toLowerCase();
  const paid = ["paid", "captured"].includes(order.paymentStatus.toLowerCase());
  const pending = order.paymentStatus.toLowerCase() === "pending";
  return (
    <div className="grid justify-items-start gap-1">
      <Badge variant={paid ? "secondary" : "outline"} className="h-6 gap-1.5 rounded-md px-2">
        {paid && <CircleCheck aria-hidden="true" />}
        {pending && <Clock3 aria-hidden="true" />}
        {paid ? "Paid" : order.paymentStatus}
      </Badge>
      <span className="text-xs text-muted-foreground">{method === "cod" ? "Cash on delivery" : method === "razorpay" ? "Online · Razorpay" : order.paymentMethod}</span>
    </div>
  );
}

function Fulfillment({ order, update }) {
  if (!order.nextStatuses.length) return <span className="inline-flex items-center gap-2 font-medium">
    {order.status.toLowerCase() === "delivered" && <Check aria-hidden="true" className="size-4" />}{order.status}
  </span>;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" size="sm" disabled={update.isPending}
        aria-label={`Change fulfillment for ${order.order_id}, currently ${order.status}`}
        className="min-w-28 justify-between rounded-md" />}>
        {order.status}{update.isPending ? <Spinner /> : <ChevronDown />}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-max">
        {order.nextStatuses.map(status => (
          <DropdownMenuItem key={status} variant={status === "Cancelled" ? "destructive" : "default"}
            onClick={() => update.mutate({ orderId: order.order_id, previousStatus: order.status, status })}>
            {status === "Delivered" && order.canReceivePayment ? "Deliver and mark paid" : status}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function OrderDetails({ order, update }) {
  const address = order.shippingAddress;
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="link" className="h-auto max-w-full justify-start rounded-sm p-0 text-left font-mono text-xs font-semibold text-foreground" />}>
        <span className="truncate">{order.order_id}</span>
      </SheetTrigger>
      <SheetContent className="gap-5 overflow-y-auto p-5">
        <SheetHeader className="p-0 pr-8">
          <SheetTitle className="wrap-break-word">{order.order_id}</SheetTitle>
          <SheetDescription>{order.user.name || "Customer"} · {calendarDate.format(new Date(order.createdAt))}</SheetDescription>
        </SheetHeader>
        <Separator />
        <section>
          <h2 className="mb-2 font-semibold">Order items</h2>
          <ul className="divide-y">
            {order.orderItems.map(item => (
              <li key={item.id} className="flex justify-between gap-4 py-2">
                <span>{item.product.name || "Product"}<small className="block text-muted-foreground">{item.quantity} × {currency.format(item.discountedPrice)}</small></span>
                <span className="tabular-nums">{currency.format(item.quantity * Number(item.discountedPrice))}</span>
              </li>
            ))}
          </ul>
          <p className="flex justify-between border-t pt-2 font-semibold"><span>Order total</span>{currency.format(order.total)}</p>
        </section>
        <section>
          <h2 className="mb-1 font-semibold">Shipping address</h2>
          <p>{[address?.name, address?.address, address?.city, address?.state, address?.pincode, address?.country].filter(Boolean).join(", ") || "Address unavailable"}</p>
          {address?.phone && <p>{address.phone}</p>}
        </section>
        <Separator />
        <section className="space-y-2">
          <h2 className="font-semibold">Payment</h2>
          <Payment order={order} />
          {order.refundedAmount != null && <p>Processed refunds {currency.format(order.refundedAmount)}</p>}
        </section>
        <section className="space-y-2">
          <h2 className="font-semibold">Fulfillment</h2>
          <Fulfillment order={order} update={update} />
          {update.isError && <MutationError error={update.error} />}
        </section>
      </SheetContent>
    </Sheet>
  );
}

function MutationError({ error }) {
  return <p role="alert" className="mt-1 max-w-48 text-xs whitespace-normal text-destructive">{error.response?.data?.msg ?? "Could not update the order. Try again."}</p>;
}

function OrderRow({ order }) {
  const queryClient = useQueryClient();
  const update = useMutation({
    mutationFn: updateOrderStatus,
    onSettled: () => queryClient.invalidateQueries({ queryKey: orderKeys.all }),
  });
  return (
    <TableRow className="[&>td]:px-4 [&>td]:py-3.5">
      <TableCell>
        <OrderDetails order={order} update={update} />
        <p className="mt-1 text-xs text-muted-foreground">{calendarDate.format(new Date(order.createdAt))}</p>
      </TableCell>
      <TableCell className="truncate font-medium" title={order.user.name}>{order.user.name || "—"}</TableCell>
      <TableCell><Fulfillment order={order} update={update} />{update.isError && <MutationError error={update.error} />}</TableCell>
      <TableCell><Payment order={order} /></TableCell>
      <TableCell className="text-right font-semibold tabular-nums">{currency.format(order.total)}</TableCell>
    </TableRow>
  );
}

export default function Orders() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState(false);
  const { data, isPlaceholderData, isPending, isFetching, isError, error, refetch } = useAdminOrders(page, search.trim());

  async function download() {
    setExporting(true);
    setExportError(false);
    try {
      const blob = await exportAdminOrders();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "orders.csv";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setExportError(true);
    } finally {
      setExporting(false);
    }
  }

  return (
    <main className="mx-auto w-full min-w-0 max-w-7xl space-y-5 p-4 sm:p-6 lg:p-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-sora text-3xl font-semibold tracking-tight">Orders</h1>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" aria-label="Refresh orders" title="Refresh orders" disabled={isFetching} onClick={() => refetch()}><RefreshCw className={isFetching ? "animate-spin" : ""} /></Button>
          <Button onClick={download} disabled={exporting}><Download />{exporting ? "Exporting…" : "Export CSV"}</Button>
        </div>
      </header>
      {exportError && <p role="alert" className="text-sm text-destructive">Could not export orders. Try again.</p>}
      {data && <Overview stats={data.stats} />}
      <Card className="min-w-0 gap-0 rounded-xl py-0">
        <CardHeader className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-5">
          <div className="flex items-baseline gap-2">
            <CardTitle>Order history</CardTitle>
            {data && <span className="text-sm text-muted-foreground">{data.stats.total.toLocaleString("en-IN")} total</span>}
          </div>
          <div className="relative w-full sm:w-80">
            <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input type="search" aria-label="Search by order ID or customer name" placeholder="Search order ID or customer" className="rounded-md pl-9"
              value={search} onChange={event => { setSearch(event.target.value); setPage(1); }} />
          </div>
        </CardHeader>
        <Separator />
        {isPending || isPlaceholderData ? <div className="flex justify-center p-12" role="status"><Spinner /><span className="sr-only">Loading orders</span></div>
          : isError ? <ErrorPage status={error?.response?.status} onRetry={refetch} /> : <>
          <Table aria-label="Order history" className="min-w-3xl table-fixed">
            <TableHeader className="bg-muted/60"><TableRow className="[&>th]:px-4 [&>th]:text-xs [&>th]:text-muted-foreground">
              <TableHead className="w-[29%]">Order / Date</TableHead>
              <TableHead className="w-[20%]">Customer</TableHead>
              <TableHead className="w-[18%]">Fulfillment</TableHead>
              <TableHead className="w-[17%]">Payment</TableHead>
              <TableHead className="w-[16%] text-right">Total</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {data.orders.map(order => <OrderRow key={order.order_id} order={order} />)}
              {!data.orders.length && <TableRow><TableCell colSpan={5} className="h-28 text-center text-muted-foreground">{search.trim() ? "No orders match this search." : "No orders yet."}</TableCell></TableRow>}
            </TableBody>
          </Table>
          <CardFooter className="justify-between border-t px-4 py-3">
            <span className="text-xs text-muted-foreground">{data.total ? `${(page - 1) * 25 + 1}–${Math.min(page * 25, data.total)} of ${data.total}` : "0 orders"}</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button>
              <Button variant="outline" size="sm" disabled={page * 25 >= data.total} onClick={() => setPage(page + 1)}>Next</Button>
            </div>
          </CardFooter>
        </>}
      </Card>
    </main>
  );
}
