"use client";

import type { MouseEvent, ReactNode } from "react";

export function SectionAnchorLink({
  targetId,
  className,
  children,
}: {
  targetId: string;
  className?: string;
  children: ReactNode;
}) {
  const scrollToSection = (event: MouseEvent<HTMLAnchorElement>) => {
    const section = document.getElementById(targetId);
    if (!section) return;
    event.preventDefault();
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    section.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
    window.history.replaceState(null, "", `#${targetId}`);
  };

  return (
    <a href={`#${targetId}`} onClick={scrollToSection} className={className}>
      {children}
    </a>
  );
}
