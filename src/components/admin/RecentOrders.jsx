import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

const RecentOrders = ({ recentOrders }) => {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle>Recent orders</CardTitle>
        <span className="flex">
          <Link className="text-sm hover:underline" to="/admin/orders">View orders</Link>
        </span>
      </CardHeader>
      <CardContent>
        <div className="divide-y rounded-md border">
          {!recentOrders.length && <p className="p-3 text-sm text-muted-foreground">No orders yet.</p>}
          {recentOrders.map((order) => (
            <div
              key={order.order_id}
              className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-3 px-3 py-3 text-sm"
            >
              <span className="break-all font-medium wrap-break-word line-clamp-1">{order.order_id}</span>
              <span className="truncate text-muted-foreground">
                {order.user.name || "Customer"}
              </span>
              <span className="text-right">
                <span className="block font-medium">{new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(order.total)}</span>
                <span className="text-xs text-muted-foreground">
                  {order.status}
                </span>
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default RecentOrders;
