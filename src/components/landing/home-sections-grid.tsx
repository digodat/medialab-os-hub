"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  CpuChipIcon,
  Bars3BottomLeftIcon,
  ShieldCheckIcon,
  BookOpenIcon,
  Squares2X2Icon,
  CubeIcon,
} from "@heroicons/react/24/outline";
import { prefetchArchitectureDiagramChunk } from "@/lib/architecture/prefetch-diagram-chunk";

const SECTIONS = [
  { href: "/architecture", Icon: CpuChipIcon, key: "architecture" },
  { href: "/multi-client", Icon: Squares2X2Icon, key: "multiClient" },
  { href: "/product", Icon: CubeIcon, key: "product" },
  { href: "/roadmap", Icon: Bars3BottomLeftIcon, key: "roadmap" },
  { href: "/security", Icon: ShieldCheckIcon, key: "security" },
  { href: "/knowledge", Icon: BookOpenIcon, key: "knowledge" },
] as const;

export function HomeSectionsGrid() {
  const t = useTranslations("common.nav");
  return (
    <div className="grid grid-cols-2 md:grid-cols-6 gap-3 md:gap-4">
      {SECTIONS.map(({ href, Icon, key }) => {
        const label = t(key);
        const prefetchDiagram = href === "/architecture";
        return (
          <Link
            key={href}
            href={href}
            onMouseEnter={
              prefetchDiagram ? prefetchArchitectureDiagramChunk : undefined
            }
            onFocus={
              prefetchDiagram ? prefetchArchitectureDiagramChunk : undefined
            }
            className="group flex flex-col items-center justify-center p-4 md:p-5 border-2 border-foreground/10 hover:border-brand/50 transition-all duration-300 rounded-xl bg-white/60 backdrop-blur-sm shadow-md shadow-foreground/5 hover:shadow-lg hover:shadow-foreground/10"
          >
            <Icon className="h-5 w-5 text-foreground/70 group-hover:text-brand mb-2 transition-colors" />
            <span className="text-center text-xs font-bold tracking-widest text-foreground/70 group-hover:text-foreground transition-colors uppercase">
              {label}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
