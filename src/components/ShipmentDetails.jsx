import { Check } from "lucide-react";

const steps = [
  { label: "Order placed", statuses: ["pending", "placed"] },
  { label: "Preparing shipment", statuses: ["processing"] },
  { label: "Shipped", statuses: ["shipped"] },
  { label: "Delivered", statuses: ["delivered"] },
];

export default function ShipmentDetails({ status, address }) {
  const key = String(status ?? "").trim().toLowerCase();
  const current = steps.findIndex(step => step.statuses.includes(key));
  const cancelled = key === "cancelled" || key === "canceled";
  const destination = [address?.address, address?.city, address?.state, address?.pincode, address?.country]
    .filter(Boolean).join(", ");

  return (
    <section className="space-y-3 text-sm">
      <h3 className="font-semibold">Shipment details</h3>
      {current >= 0 ? (
        <ol aria-label="Shipment progress" className="grid gap-2">
          {steps.map((step, index) => (
            <li key={step.label} aria-current={index === current ? "step" : undefined}
              className={`flex items-center gap-2.5 ${index === current ? "font-semibold" : "text-muted-foreground"}`}>
              <span aria-hidden="true" className={`grid size-6 shrink-0 place-items-center rounded-full border text-xs ${index === current ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>
                {index < current ? <Check className="size-3.5" /> : index + 1}
              </span>
              {step.label}
              {index < current && <span className="sr-only">Completed</span>}
            </li>
          ))}
        </ol>
      ) : <div className={cancelled ? "font-medium text-destructive" : "text-muted-foreground"}>
        {cancelled ? "Order cancelled" : "Shipment progress unavailable"}
      </div>}
      {key === "shipped" && <div className="text-muted-foreground">Tracking details are not available yet.</div>}
      <div className="border-t pt-3">
        <h4 className="mb-1 font-medium">Shipping to</h4>
        {address?.name && <div>{address.name}</div>}
        <div className="text-muted-foreground">{destination || "Address unavailable"}</div>
        {address?.phone && <div className="text-muted-foreground">{address.phone}</div>}
      </div>
    </section>
  );
}
