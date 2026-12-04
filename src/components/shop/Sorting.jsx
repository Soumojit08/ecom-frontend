export default function Sorting({ count, sort, onSort }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="text-sm text-muted-foreground">{count} {count === 1 ? "product" : "products"}</span>
      <select aria-label="Sort products" value={sort} onChange={event => onSort(event.target.value)}
        className="rounded-md border bg-background px-3 py-2 text-sm">
        <option value="featured">Recommended</option>
        <option value="newest">Newest</option>
        <option value="low">Price: low to high</option>
        <option value="high">Price: high to low</option>
      </select>
    </div>
  );
}
