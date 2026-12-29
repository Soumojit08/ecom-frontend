import { categoryLabel, categorySlug } from "@/data/catalogCategories";
import { ArrowRight } from "lucide-react";
import { Button } from "./ui/button";
import {
  Card,
  CardHeader,
  CardContent,
  CardDescription,
  CardTitle,
} from "./ui/card";
import { Link } from "react-router-dom";

const CategoryCard = (props) => {
  const { name, description, image } = props.product;
  const { id } = props.product;
  const colSpan = id == 1 ? "lg:col-span-2" : "col-span-1";

  return (
    <>
      <Card className={`min-w-0 w-full gap-3 ${colSpan}`}>
        <CardHeader className="pb-0">
          <CardTitle>
            <h1 className="text-2xl font-barlow capitalize">{categoryLabel(name)}</h1>
          </CardTitle>
          <CardDescription className="text-muted-foreground line-clamp-2">
            {description}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            variant="link"
            nativeButton={false}
            render={<Link to={`/shop/${encodeURIComponent(categorySlug(name))}`} />}
            className="text-sm font-barlow tracking-wide p-0"
          >
            View Products
            <ArrowRight size={24} />
          </Button>
          <div className="flex items-center justify-center w-full flex-col gap-4">
            <img
              src={image}
              alt=""
              className="h-36 sm:h-40 lg:h-48 w-full object-contain drop-shadow-2xl"
            />
          </div>
        </CardContent>
      </Card>
    </>
  );
};

export default CategoryCard;
