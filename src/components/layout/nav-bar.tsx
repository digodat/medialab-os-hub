"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { BrandWordmark } from "@/components/layout/brand-wordmark";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { prefetchArchitectureDiagramChunk } from "@/lib/architecture/prefetch-diagram-chunk";

// Labels live in messages under common.nav.<key>.
const NAV_LINKS = [
  { href: "/", key: "home" },
  { href: "/architecture", key: "architecture" },
  { href: "/multi-client", key: "multiClient" },
  { href: "/product", key: "product" },
  { href: "/roadmap", key: "roadmap" },
  { href: "/security", key: "security" },
  { href: "/knowledge", key: "knowledge" },
] as const;

// The home link matches exactly; section links match any nested path.
const matchesHref = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname.startsWith(href);

// All sections append their name to the brand title in the navbar instead of
// showing it as an in-page section heading. The label is reused from NAV_LINKS.
export function NavBar() {
  const pathname = usePathname();
  const t = useTranslations("common.nav");

  const activeKey = NAV_LINKS.find(
    ({ href }) => href !== "/" && matchesHref(pathname, href),
  )?.key;
  const brandSuffix = activeKey ? t(activeKey) : undefined;

  return (
    <header
      className="fixed top-0 isolate w-full z-50 border-b border-foreground/5 transform-gpu"
      style={{ backgroundColor: "color-mix(in srgb, var(--app-background) 85%, transparent)" }}
    >
      <div
        className="absolute inset-0 backdrop-blur-md"
        aria-hidden="true"
        style={{ WebkitBackdropFilter: "blur(12px)" }}
      />
      <div className="relative max-w-[1440px] mx-auto px-8 md:px-16 h-16 flex items-center justify-between">
        {brandSuffix ? (
          <span className="font-heading text-xl tracking-tighter text-foreground leading-none">
            <span className="opacity-85">
              <BrandWordmark />
            </span>
            <span className="opacity-[0.73]"> - {brandSuffix}</span>
          </span>
        ) : (
          <Link
            href="/"
            className="font-heading text-xl tracking-tighter text-foreground leading-none"
          >
            <span className="opacity-85">
              <BrandWordmark />
            </span>
          </Link>
        )}
        <nav className="hidden lg:flex items-center gap-7">
          {NAV_LINKS.map(({ href, key }) => {
            const label = t(key);
            const isActive = matchesHref(pathname, href);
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
                className={`grid text-sm tracking-tight transition-colors duration-200 ${
                  isActive
                    ? "text-brand"
                    : "text-foreground/45 hover:text-foreground"
                }`}
              >
                {/* Invisible bold copy reserves the bold width so toggling
                    weight on active never shifts sibling links */}
                <span aria-hidden="true" className="col-start-1 row-start-1 invisible font-bold">
                  {label}
                </span>
                <span
                  className={`col-start-1 row-start-1 ${isActive ? "font-bold" : "font-semibold"}`}
                >
                  {label}
                </span>
              </Link>
            );
          })}
          <LanguageSwitcher />
        </nav>
      </div>
    </header>
  );
}
