"use client";

import Link from "next/link";
import {
  Bars3BottomLeftIcon,
  ShieldCheckIcon,
  BookOpenIcon,
  Squares2X2Icon,
  CubeIcon,
} from "@heroicons/react/24/outline";

const SECTIONS = [
  { href: "/multi-client", Icon: Squares2X2Icon, label: "Diseño multicliente" },
  { href: "/product", Icon: CubeIcon, label: "Producto" },
  { href: "/roadmap", Icon: Bars3BottomLeftIcon, label: "Hoja de Ruta" },
  { href: "/security", Icon: ShieldCheckIcon, label: "Seguridad" },
  { href: "/knowledge", Icon: BookOpenIcon, label: "Conocimiento" },
] as const;

export function HomeSectionsGrid() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-4">
      {SECTIONS.map(({ href, Icon, label }) => {
        return (
          <Link
            key={href}
            href={href}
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
