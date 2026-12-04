import { ArrowRight } from "lucide-react";
import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Input } from "./ui/input";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";

const SellerRegister = () => {
  return (
    <section className="my-10 grid items-start gap-5 px-4 sm:px-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:px-12 xl:gap-12">
      <Card className="min-w-0 p-4 sm:p-6">
        <div>
          <div>
            <h2 className="font-barlow text-3xl font-medium tracking-tight text-foreground sm:text-4xl xl:text-5xl">
              Grow your store with our marketplace.
            </h2>
            <p className="my-2 max-w-xl leading-6 text-muted-foreground">
              Join a curated network of sellers, reach thousands of shoppers,
              and get personalized support to launch your products faster.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 max-w-3xl">
              <Card className="rounded-lg bg-muted">
                <CardHeader>
                  <CardTitle className="text-sm uppercase tracking-[0.18em] text-muted-foreground">
                    Fast Support
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-6 text-foreground">
                    Our team helps you onboard and list your first product
                    quickly.
                  </p>
                </CardContent>
              </Card>

              <Card className="rounded-lg bg-muted">
                <CardHeader>
                  <CardTitle className="text-sm uppercase tracking-[0.18em] text-muted-foreground">
                    Trusted Platform
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>
                    <p className="text-sm leading-6 text-foreground">
                      Sell with confidence using a modern storefront designed
                      for performance.
                    </p>
                  </CardDescription>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </Card>

      <Card className="min-w-0 p-4 sm:p-6">
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="input-seller-email">Email</FieldLabel>
            <Input
              id="input-seller-email"
              type="email"
              placeholder="example@email.com"
            />
          </Field>
          <Field>
            <Field>
              <FieldLabel htmlFor="input-seller-product">Product Details</FieldLabel>
              <Input
                id="input-seller-product"
                type="text"
                placeholder="Laptop Retailer, Graphics Card Supplier etc."
              />
              <FieldDescription>
                Our team will reach out to you very soon
              </FieldDescription>
            </Field>
            <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:flex-wrap sm:items-center">
              <Button variant="default" size="lg">
                Submit
              </Button>
              <Button variant="link">
                Contact Us via Instagram
                <span>
                  <ArrowRight size={24} />
                </span>
              </Button>
            </div>
          </Field>
        </FieldGroup>
      </Card>
    </section>
  );
};

export default SellerRegister;
