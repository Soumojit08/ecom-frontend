import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

const ProductCatalouge = ({ products }) => {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle>Top products</CardTitle>
        <span className="flex">
          <h6>All-time units ordered</h6>
        </span>
      </CardHeader>
      <CardContent className="space-y-4">
        {products.map(product => (
          <div key={product.id}>
            <div className="mb-1 flex items-center justify-between gap-3 text-sm">
              <span className="text-muted-foreground">{product.name || `Product #${product.id}`}</span>
              <span className="font-medium">{product.units}</span>
            </div>
            <div aria-hidden="true" className="h-2 rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary" style={{ width: `${product.units / products[0].units * 100}%` }} />
            </div>
          </div>
        ))}
        {!products.length && <p className="text-sm text-muted-foreground">No products ordered yet.</p>}
      </CardContent>
    </Card>
  );
};

export default ProductCatalouge;
