import { Button } from "@/components/ui/button";
import playstation from "../assets/PlayStation 5 Digital-Photoroom.png";
import BlurText from "@/components/ui/BlurText";
import { Link } from "react-router-dom";
import { Check } from "lucide-react";

const Hero = () => {
  const listItems = [
    "Compatibility Checker",
    "AI Recommendations",
    "Smart PC Builder",
    "Save & Share Builds",
  ];

  return (
    <section className="px-4 py-5 sm:p-6 lg:p-10 xl:p-12">
      <section className="grid items-center gap-6 rounded-xl bg-primary p-5 sm:p-8 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:min-h-[60vh] lg:p-12">
        <article id="left" className="min-w-0 space-y-1.5">
          <h1>
            <BlurText
              text="Build Your Perfect PC"
              delay={10}
              animateBy="words"
              direction="top"
              className="capitalize text-3xl sm:text-4xl lg:text-5xl xl:text-6xl text-secondary tracking-wide font-sora font-semibold"
            />
          </h1>
          <h2 className="mb-4">
            <BlurText
              text="With Confidence."
              delay={10}
              animateBy="words"
              direction="bottom"
              className="capitalize text-3xl sm:text-4xl lg:text-5xl xl:text-6xl text-secondary tracking-wide font-sora font-semibold"
            />
          </h2>
          <p className="mb-6 max-w-prose text-base text-muted/80 lg:text-lg">
            Compare components, check compatibility, receive AI-powered
            recommendations, and build your dream PC—all from one intelligent
            platform.
          </p>

          {/* cta  */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
            <Button
              variant="secondary"
              nativeButton={false}
              render={<Link to="/pc-builder" />}
              size="lg"
              className="h-auto px-5 py-3 text-base xl:px-10 xl:text-xl shadow-2xl font-sora "
            >
              Build Your PC
            </Button>
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link to="/shop" />}
              size="lg"
              className="h-auto px-5 py-3 text-base xl:px-10 xl:text-xl shadow-2xl text-secondary bg-transparent font-sora"
            >
              Explore Products
            </Button>
          </div>

          <div className="mt-4">
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm lg:text-base capitalize text-secondary">
              {listItems.map((list) => (
                <li key={list} className="flex items-center gap-1">
                  <Check size={16} />
                  <span>{list}</span>
                </li>
              ))}
            </ul>
          </div>
        </article>
        <div
          id="right"
          className="flex min-w-0 items-center justify-center"
        >
          <img
            src={playstation}
            alt=""
            className="h-auto max-h-48 max-w-full object-contain brightness-90 hue-rotate-90 drop-shadow-2xl sm:max-h-64 md:max-h-96"
          />
        </div>
      </section>
    </section>
  );
};

export default Hero;
