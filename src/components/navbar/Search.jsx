import { Search as SearchIcon } from "lucide-react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function Search({ className = "hidden max-w-md flex-2 md:block" }) {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const current = params.get("search") ?? "";
  function submit(event) {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get("search").trim();
    navigate(value ? "/shop?search=" + encodeURIComponent(value) : "/shop");
  }
  return (
    <form key={current} role="search" onSubmit={submit} className={className}>
      <div className="relative">
        <Input name="search" type="search" aria-label="Search products" defaultValue={current}
          placeholder="Search products" className="h-10 rounded-md bg-background pr-11" />
        <Button type="submit" size="icon-sm" variant="ghost" aria-label="Submit product search"
          className="absolute right-1 top-1/2 -translate-y-1/2 text-muted-foreground"><SearchIcon /></Button>
      </div>
    </form>
  );
}
