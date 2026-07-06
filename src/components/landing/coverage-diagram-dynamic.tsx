"use client";

import dynamic from "next/dynamic";

const CoverageDiagram = dynamic(
  () =>
    import("@/components/landing/coverage-diagram").then(
      (mod) => mod.CoverageDiagram,
    ),
  {
    loading: () => (
      <div
        aria-hidden="true"
        className="min-h-[28rem] animate-pulse rounded-xl bg-foreground/[0.04]"
      />
    ),
  },
);

export function CoverageDiagramDynamic() {
  return <CoverageDiagram />;
}
