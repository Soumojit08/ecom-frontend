import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Eye } from "lucide-react";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

const ChartData = ({ chartData, hasOrders }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Sales overview</span>
          <span className="text-xs font-normal text-muted-foreground">
            Last 30 days (UTC)
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {hasOrders ? (
          <><ChartContainer
            config={{
              revenue: {
                label: "Net revenue (INR)",
                color: "var(--primary)",
              },
            }}
            className=" h-60 w-full px-4"
          >
            <BarChart
              accessibilityLayer
              data={chartData}
              margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
            >
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="date"
                tickLine={true}
                axisLine={true}
                tickMargin={10}
                tickFormatter={(value) => value.slice(5)}
              />
              <YAxis tickLine={true} axisLine={true} width={50} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="revenue" fill="var(--color-revenue)" radius={2} />
            </BarChart>
          </ChartContainer>{chartData.some(day => day.revenue === null) && <p className="text-xs text-muted-foreground">Days awaiting refund reconciliation are omitted.</p>}</>
        ) : (
          <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
            <Eye className="size-4" />
            No sales data available yet
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ChartData;
