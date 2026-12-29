import { categories, categoryLabel, categorySlug } from "@/data/catalogCategories";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { PackagePlus, RotateCcw } from "lucide-react";
import { useSaveProduct } from "@/hooks/useProducts";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "../ui/field";
import { Input } from "../ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import ProductCard from "../ProductCard";

const categorySlugs = categories.map(item => item.slug);

const initialForm = {
  brand: "",
  name: "",
  category: "",
  price: "",
  ratingCount: "",
  metadataSpecs: "",
};
const formFor = (product) => product ? {
  name: product.name ?? "",
  brand: product.brand ?? "",
  category: categorySlug(product.category),
  price: product.price ?? "",
  ratingCount: product.rating_count ?? "",
  metadataSpecs: product.metadata_specs == null ? "" : JSON.stringify(product.metadata_specs, null, 2),
} : initialForm;

const AddProduct = ({ product, onClose }) => {
  const [form, setForm] = useState(() => formFor(product));
  const [imageFile, setImageFile] = useState(null);
  const imageInputRef = useRef(null);
  const mutation = useSaveProduct(product?.id);
  const [previewUrl, setPreviewUrl] = useState("");
  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);

  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const resetForm = () => {
    setForm(formFor(product));
    setImageFile(null);
    setPreviewUrl("");
    if (imageInputRef.current) {
      imageInputRef.current.value = "";
    }
  };

  const submitProduct = (event) => {
    event.preventDefault();

    const trimmedName = form.name.trim();
    const trimmedCategory = form.category.trim();
    const parsedPrice = Number(form.price);

    if (
      !trimmedName ||
      !trimmedCategory ||
      !Number.isFinite(parsedPrice) ||
      parsedPrice <= 0
    ) {
      toast.error("Enter a product name, category, and a valid price");
      return;
    }

    let metadataSpecs = null;
    if (form.metadataSpecs.trim()) {
      try {
        metadataSpecs = JSON.parse(form.metadataSpecs);
        if (
          metadataSpecs === null ||
          Array.isArray(metadataSpecs) ||
          typeof metadataSpecs !== "object"
        ) {
          throw new Error("Specifications must be a JSON object");
        }
      } catch (error) {
        toast.error(error.message || "Specifications must be valid JSON");
        return;
      }
    }

    const legacyType = product?.category?.trim().toUpperCase();
    if (trimmedCategory === "storage" && ["SSD", "HDD"].includes(legacyType) && !metadataSpecs?.Type) {
      metadataSpecs = { ...metadataSpecs, Type: legacyType };
    }

    const parsedRating =
      form.ratingCount === "" ? null : Number(form.ratingCount);

    if (
      parsedRating !== null &&
      (!Number.isInteger(parsedRating) || parsedRating < 0)
    ) {
      toast.error("Rating count must be zero or a positive number");
      return;
    }

    if (!imageFile && !product) {
      toast.error("Select a product image");
      return;
    }

    const payload = new FormData();
    payload.append("brand", form.brand.trim());
    payload.append("name", trimmedName);
    payload.append("category", trimmedCategory);
    payload.append("price", String(parsedPrice));
    payload.append("rating_count", parsedRating ?? "");
    payload.append("metadata_specs", JSON.stringify(metadataSpecs));
    if (imageFile) payload.append("image", imageFile);

    mutation.mutate(payload, {
      onSuccess: onClose ?? resetForm,
    });
  };

  const parsedPrice = Number(form.price);
  const previewProduct = {
    id: "preview",
    brand: form.brand.trim(),
    name: form.name.trim() || "Product name",
    category: form.category.trim(),
    price:
      Number.isFinite(parsedPrice) && parsedPrice > 0
        ? parsedPrice
        : "Price",
    rating_count:
      form.ratingCount === "" ? null : Number(form.ratingCount),
    image_url: previewUrl || product?.image_url,
    description: form.brand.trim() || "Brand",
  };

  return (
    <section className="min-h-full bg-muted/20 p-4 pb-8 sm:p-6 sm:pb-10 lg:p-8 lg:pb-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <Badge variant="outline" className="mb-3">
              <PackagePlus />
              Inventory
            </Badge>
            <h1 className="font-sora text-2xl font-semibold tracking-tight">
              {product ? "Edit product" : "Add new product"}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {product ? product.name : "Create a new product and publish it to the store catalogue."}
            </p>
          </div>
        </div>

        <form onSubmit={submitProduct}>
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px] mb-2" >
            <Card className="gap-0 py-0">
              <CardHeader className="border-b py-5">
                <CardTitle>Product information</CardTitle>
                <CardDescription>
                  Enter the details customers will see in the shop.
                </CardDescription>
              </CardHeader>

              <CardContent className="py-6">
                <FieldGroup className="gap-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field>
                      <FieldLabel htmlFor="product-name">
                        Product name *
                      </FieldLabel>
                      <Input
                        id="product-name"
                        value={form.name}
                        onChange={updateField("name")}
                        placeholder="AMD Ryzen 5 5600"
                        disabled={mutation.isPending}
                      />
                    </Field>

                    <Field>
                      <FieldLabel htmlFor="product-brand">Brand</FieldLabel>
                      <Input
                        id="product-brand"
                        value={form.brand}
                        onChange={updateField("brand")}
                        placeholder="AMD"
                        disabled={mutation.isPending}
                      />
                    </Field>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field>
                      <FieldLabel>Category *</FieldLabel>
                      <Select
                        value={form.category}
                        onValueChange={(value) =>
                          setForm((current) => ({
                            ...current,
                            category: value,
                          }))
                        }
                        disabled={mutation.isPending}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select a category">{categoryLabel(form.category) || undefined}</SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          {Array.from(new Set([form.category, ...categorySlugs].filter(Boolean))).map((category) => (
                            <SelectItem key={category} value={category}>
                              {categoryLabel(category)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {form.category === "storage" && (
                        <FieldDescription>
                          Set Type in specifications to SSD, HDD, Hybrid or an RPM speed.
                          For example, <code>{'{"Type":"SSD"}'}</code>
                        </FieldDescription>
                      )}
                    </Field>

                    <Field>
                      <FieldLabel htmlFor="product-price">Price *</FieldLabel>
                      <div className="relative">
                        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-muted-foreground">
                          ₹
                        </span>
                        <Input
                          id="product-price"
                          className="pl-7"
                          type="text"
                          inputMode="decimal"
                          value={form.price}
                          onChange={updateField("price")}
                          placeholder="11999"
                          disabled={mutation.isPending}
                        />
                      </div>
                    </Field>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field>
                      <FieldLabel htmlFor="product-rating">
                        Rating count
                      </FieldLabel>
                      <Input
                        id="product-rating"
                        type="text"
                        inputMode="numeric"
                        value={form.ratingCount}
                        onChange={updateField("ratingCount")}
                        placeholder="250"
                        disabled={mutation.isPending}
                      />
                    </Field>

                    <Field>
                      <FieldLabel htmlFor="product-image">{product ? "Replace image" : "Product image *"}</FieldLabel>
                      <Input
                        id="product-image"
                        ref={imageInputRef}
                        type="file"
                        accept="image/*"
                        onChange={(event) => {
                          const file = event.target.files?.[0] ?? null;
                          setImageFile(file);
                          setPreviewUrl(file ? URL.createObjectURL(file) : "");
                        }}
                        disabled={mutation.isPending}
                      />
                    </Field>
                  </div>

                  <Field>
                    <FieldLabel htmlFor="product-specs">
                      Specifications
                    </FieldLabel>
                    <textarea
                      id="product-specs"
                      value={form.metadataSpecs}
                      onChange={updateField("metadataSpecs")}
                      rows={5}
                      disabled={mutation.isPending}
                      placeholder={'{\n  "cores": "6",\n  "threads": "12"\n}'}
                      className="w-full resize-y rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-input/30"
                    />
                    <FieldDescription>
                      Optional JSON object used for the product specification
                      table.
                    </FieldDescription>
                  </Field>
                </FieldGroup>
              </CardContent>

              <CardFooter className="flex flex-col-reverse gap-3 border-t px-6 py-5 sm:flex-row sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={onClose ?? resetForm}
                  disabled={mutation.isPending}
                >
                  <RotateCcw />
                  {product ? "Cancel" : "Clear"}
                </Button>
                <Button type="submit" size="lg" disabled={mutation.isPending}>
                  <PackagePlus />
                  {mutation.isPending ? "Saving..." : product ? "Save changes" : "Add product"}
                </Button>
              </CardFooter>
            </Card>

            <Card className="gap-0 py-0 lg:sticky lg:top-6">
              <CardHeader className="border-b py-5">
                <CardTitle>Product preview</CardTitle>
                <CardDescription>
                  Live preview of the shop card.
                </CardDescription>
              </CardHeader>

              <CardContent className="p-4">
                <div className="pointer-events-none select-none">
                  <ProductCard
                    product={previewProduct}
                    className="mx-auto mb-0 max-w-full"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </form>
      </div>
    </section>
  );
};

export default AddProduct;
