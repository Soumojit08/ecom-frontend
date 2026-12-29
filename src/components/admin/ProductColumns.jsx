import { categoryLabel } from "@/data/catalogCategories";
import ProductImage from "@/components/ProductImage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";

const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

const getProductColumns = (onEdit, onRemove) => [
  {
    accessorKey: "name",
    header: "Product",
    cell: ({ row }) => {
      const product = row.original;
      return (
        <div className="flex min-w-0 items-center gap-3 py-1">
          <ProductImage src={product.image_url} alt="" loading="lazy" className="size-11 shrink-0 rounded-sm border bg-background object-contain p-1" />
          <div className="min-w-0 wrap-break-word">
            <div className="max-w-80 whitespace-normal font-medium">{product.name || "Unnamed product"}</div>
            <div className="text-xs text-muted-foreground">{product.brand || "No brand"}</div>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "category",
    header: "Category",
    cell: ({ getValue }) => <Badge className="max-w-full truncate rounded-sm" variant="outline">{categoryLabel(getValue()) || "Uncategorized"}</Badge>,
  },
  {
    accessorKey: "price",
    header: "Price",
    cell: ({ getValue }) => <span className="font-medium tabular-nums">{getValue() == null ? "—" : money.format(getValue())}</span>,
  },
  {
    accessorKey: "rating_count",
    header: "Ratings",
    cell: ({ getValue }) => Number(getValue() || 0).toLocaleString("en-IN"),
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => (
      <div className="flex justify-center gap-1">
        <Button variant="outline" size="icon-sm" className="rounded-sm" title="Edit product" aria-label={`Edit ${row.original.name}`} onClick={() => onEdit(row.original)}>
          <Pencil />
        </Button>
        <Button variant="ghost" size="icon-sm" className="rounded-sm text-destructive" title="Remove product" aria-label={`Remove ${row.original.name}`} onClick={() => onRemove(row.original)}>
          <Trash2 />
        </Button>
      </div>
    ),
  },
];

export default getProductColumns;
