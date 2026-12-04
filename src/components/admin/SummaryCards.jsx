import { CircleDollarSign, ClipboardList, Package, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

const SummaryCards = ({ data }) => {
  const summaryCards = [
    {
      label: "Net collected revenue",
      value: data.netRevenue === null ? "Awaiting reconciliation" : new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(data.netRevenue),
      change: "All time",
      icon: CircleDollarSign,
    },
    {
      label: "Total orders",
      value: data.total.toLocaleString("en-IN"),
      change: "All time",
      icon: ClipboardList,
    },
    {
      label: "Products",
      value: data.products.toLocaleString("en-IN"),
      change: "In catalogue",
      icon: Package,
    },
    {
      label: "Users",
      value: data.users?.toLocaleString("en-IN") ?? "Unavailable",
      change: "Registered accounts",
      icon: Users,
    },
  ];

  return (
    <>
      {summaryCards.map(({ label, value, change, icon: Icon }) => (
        <Card key={label} className="min-w-0">
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {label}
            </CardTitle>
            <Icon className="size-4 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold tracking-tight">{value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{change}</p>
          </CardContent>
        </Card>
      ))}
    </>
  );
};

export default SummaryCards;
