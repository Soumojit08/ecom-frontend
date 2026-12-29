import { categoryLabel } from "@/data/catalogCategories";
import { useState } from "react";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/checkbox";
import { Slider } from "../ui/slider";
import { SidebarGroup, SidebarGroupLabel, SidebarGroupContent } from "../ui/sidebar";

export default function Filters({ facets, selected, setSelected, price, setPrice, ceiling }) {
  const [expanded, setExpanded] = useState(false);
  function toggle(field, name, checked) {
    setSelected(prev => {
      const values = checked ? [...prev[field], name] : prev[field].filter(value => value !== name);
      const next = { ...prev, [field]: values };
      if (field === "category" && values.length && !values.includes("storage")) {
        next.driveType = [];
      }
      return next;
    });
  }

  return (
    <div className="divide-y px-2 pb-6">
      {["category", "driveType", "brand"].map(field => {
        const options = [...new Set([...(facets[field] ?? []), ...selected[field]])].sort();
        if (field === "driveType" && (!options.length ||
          (selected.category.length && !selected.category.includes("storage") && !selected.driveType.length))) return null;
        const visible = field === "brand" && !expanded ? options.slice(0, 5) : options;
        return <SidebarGroup key={field}>
          <SidebarGroupLabel className="capitalize">{field === "driveType" ? "Drive type" : field}</SidebarGroupLabel>
          <SidebarGroupContent className="space-y-2 px-2">
            {visible.map(name => <label key={name} className="flex cursor-pointer items-center gap-2 text-sm">
              <Checkbox checked={selected[field].includes(name)} onCheckedChange={checked => toggle(field, name, checked)} />
              {field === "category" ? categoryLabel(name) : field === "driveType" && name === "HYBRID" ? "Hybrid" : name}
            </label>)}
            {field === "brand" && options.length > 5 && <Button variant="link" size="sm" onClick={() => setExpanded(!expanded)}>{expanded ? "Show fewer" : "Show more"}</Button>}
          </SidebarGroupContent>
        </SidebarGroup>;
      })}
      <SidebarGroup>
        <SidebarGroupLabel>Price</SidebarGroupLabel>
        <SidebarGroupContent className="space-y-3 px-2 py-2">
          <Slider className="[&_[data-slot=slider-thumb]]:shadow-none" aria-label="Price range" value={price} min={0} max={ceiling} step={1000} onValueChange={setPrice} />
          <div className="flex justify-between text-xs text-muted-foreground">
            {price.map((value, i) => <span key={i}>INR {value.toLocaleString("en-IN")}</span>)}
          </div>
        </SidebarGroupContent>
      </SidebarGroup>
      <SidebarGroup>
        <SidebarGroupLabel>Availability</SidebarGroupLabel>
        <SidebarGroupContent className="space-y-2 px-2 text-sm">
          <label className="flex items-center gap-2"><Checkbox checked disabled />All products</label>
          <label className="flex items-center gap-2 text-muted-foreground"><Checkbox disabled />In stock</label>
          <p className="text-xs text-muted-foreground">Stock levels are unavailable.</p>
        </SidebarGroupContent>
      </SidebarGroup>
    </div>
  );
}
