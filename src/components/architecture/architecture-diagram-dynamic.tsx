"use client";

import dynamic from "next/dynamic";
import { ArchitectureDiagramLoader } from "@/components/architecture/architecture-diagram-loader";

const ArchitectureDiagram = dynamic(
  () =>
    import("@/components/architecture/architecture-diagram").then(
      (mod) => mod.ArchitectureDiagram,
    ),
  {
    ssr: false,
    loading: ArchitectureDiagramLoader,
  },
);

export function ArchitectureDiagramDynamic() {
  return <ArchitectureDiagram />;
}
