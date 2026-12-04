import { flexRender } from "@tanstack/react-table";
import { getCoreRowModel, useLegacyTable } from "@tanstack/react-table/legacy";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import getProductColumns from "./ProductColumns";

const alignment = {
  name: "text-left",
  category: "text-left",
  price: "text-right tabular-nums",
  rating_count: "text-right tabular-nums",
  actions: "text-center",
};

function ProductTable({ products, onEdit, onRemove, sort }) {
  const columns = getProductColumns(onEdit, onRemove);
  const table = useLegacyTable({
    data: products ?? [],
    columns,
    getRowId: (product) => String(product.id),
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <Table className="min-w-[680px] table-fixed">
      <colgroup>
        <col className="w-[38%]" />
        <col className="w-[22%]" />
        <col className="w-[17%]" />
        <col className="w-[11%]" />
        <col className="w-24" />
      </colgroup>
      <TableHeader className="bg-muted">
        {table.getHeaderGroups().map((headerGroup) => (
          <TableRow key={headerGroup.id}>
            {headerGroup.headers.map((header) => {
              const id = header.column.id;
              const active = sort.field === id;
              const ascending = sort.direction === "asc";
              return (
                <TableHead key={header.id} scope="col" className={`px-3 sm:px-4 ${alignment[id]}`}
                  aria-sort={active ? (ascending ? "ascending" : "descending") : undefined}>
                  {flexRender(header.column.columnDef.header, header.getContext())}
                </TableHead>
              );
            })}
          </TableRow>
        ))}
      </TableHeader>

      <TableBody>
        {table.getRowModel().rows.length ? (
          table.getRowModel().rows.map((row) => (
            <TableRow key={row.id}>
              {row.getVisibleCells().map((cell) => (
                <TableCell key={cell.id} className={`px-3 sm:px-4 ${alignment[cell.column.id]}`}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </TableCell>
              ))}
            </TableRow>
          ))
        ) : (
          <TableRow>
            <TableCell
              colSpan={columns.length}
              className="h-24 text-center"
            >
              No products found.
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}

export default ProductTable;
