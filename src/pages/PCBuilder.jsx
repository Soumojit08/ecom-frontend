import { ArrowRight, Cpu } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const PCBuilder = () => {
  return (
    <main className="mx-auto grid min-h-[calc(100svh-5rem)] max-w-7xl content-center items-center gap-8 px-6 py-10 text-center md:grid-cols-[1.25fr_1fr] md:px-10 md:text-left lg:gap-16 lg:px-16">
      <div>
        <p className="inline-flex items-center gap-2 font-sora text-sm font-semibold tracking-widest uppercase">
          <Cpu aria-hidden="true" className="size-5 text-primary" />
          PC Builder
        </p>
        <h1 className="mt-4 font-sora text-5xl leading-tight font-bold tracking-tight sm:text-6xl lg:text-7xl">
          Coming soon<span className="text-primary">.</span>
        </h1>
        <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-muted-foreground md:mx-0 lg:text-lg">
          Soon you’ll be able to pick your parts, check compatibility, and
          save your build. For now, explore the components in our shop.
        </p>
        <Button
          nativeButton={false}
          render={<Link to="/shop" />}
          size="lg"
          className="mt-7 h-12 px-6 font-sora text-base"
        >
          Browse components
          <ArrowRight aria-hidden="true" />
        </Button>
      </div>
      <img
        src="/coming-soon.svg"
        alt=""
        width="656"
        height="800"
        className="order-first mx-auto h-[clamp(10rem,30svh,18rem)] w-full object-contain md:order-last md:h-[min(58svh,30rem)]"
      />
    </main>
  );
};

export default PCBuilder;
