"use client";

import { BrandWordmark } from "@/components/layout/brand-wordmark";
import { Shimmer } from "@/components/ui/shimmer";

export function HeroBrand() {
  return (
    <div className="absolute top-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 font-heading text-3xl tracking-tighter text-foreground leading-none">
      <span className="opacity-80 blur-[0.5px]">
        <BrandWordmark />
      </span>
      <Shimmer
        as="span"
        className="text-[80%] opacity-65 blur-[0.5px]"
        duration={2.5}
        spread={2.5}
      >
        HUB
      </Shimmer>
    </div>
  );
}
