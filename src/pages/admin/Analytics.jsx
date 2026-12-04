import { RefreshCw } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@clerk/react";
import { orderKeys } from "@/hooks/useOrders";
import { Button } from "@/components/ui/button";
import api from "@/lib/axios";
import ErrorPage from "@/pages/ErrorPage";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import ProductCatalouge from "@/components/admin/ProductCatalouge";
import RecentOrders from "@/components/admin/RecentOrders";
import SummaryCards from "@/components/admin/SummaryCards";
import ChartData from "@/components/admin/ChartData";

const Analytics = () => {
  const { sessionId } = useAuth();
  const { data, isPending, isError, isFetching, error, refetch } = useQuery({
    queryKey: [...orderKeys.analytics, sessionId],
    refetchInterval: 30_000,
    enabled: Boolean(sessionId),
    queryFn: async ({ signal }) => (await api.get("/api/admin/analytics", { signal })).data,
  });
  if (isPending) return <Skeleton className="m-6 h-48" role="status" aria-label="Loading analytics" />;
  if (isError) return <ErrorPage status={error.response?.status ?? 500} onRetry={refetch} />;
  return (
    <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6">
      {/* Heading */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-sora text-2xl font-semibold tracking-tight">
            Overview
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Store totals and recent sales activity.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" aria-label="Refresh analytics" title="Refresh analytics" disabled={isFetching} onClick={() => refetch()}>
            <RefreshCw aria-hidden="true" className={isFetching ? "animate-spin" : ""} />
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCards data={data} />
      </div>

      <div aria-label="Order fulfillment across all orders" className="flex flex-wrap items-center gap-2">
        {["Pending", "Processing", "Shipped", "Delivered", "Cancelled"].map(stage => (
          <Badge key={stage} variant="outline">{stage} {data[stage.toLowerCase()]}</Badge>
        ))}
      </div>
      {/* Chart */}
      <ChartData chartData={data.daily} hasOrders={data.hasRecentOrders} />

      {/* Bottom section */}
      <div className="grid gap-6 lg:grid-cols-2">
        <RecentOrders recentOrders={data.recentOrders} />
        <ProductCatalouge products={data.topProducts} />
      </div>
    </div>
  );
};

export default Analytics;
