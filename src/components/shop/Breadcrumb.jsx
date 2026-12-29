import { categoryLabel } from "@/data/catalogCategories";
import { Link } from "react-router-dom";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../ui/breadcrumb";

export function BreadcrumbUse({ category }) {
  return (
    <Breadcrumb className="p-1">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink render={<Link to="/">Home</Link>} />
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink render={<Link to="/shop">Shop</Link>} />
        </BreadcrumbItem>
        {category && <>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbPage>{categoryLabel(category)}</BreadcrumbPage></BreadcrumbItem>
        </>}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

export default BreadcrumbUse;
