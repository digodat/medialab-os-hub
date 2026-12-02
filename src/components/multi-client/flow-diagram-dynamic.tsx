"use client";

import dynamic from "next/dynamic";

import MathCurveLoader from "@/components/ui/math-curve-loader";
import {
  MULTI_CLIENT_DIAGRAM_HEIGHTS,
  type MultiClientDiagramKey,
} from "@/lib/multi-client/multi-client-diagram-keys";

function DiagramLoader() {
  return (
    <div className="flex h-full items-center justify-center rounded-2xl border border-foreground/10">
      <MathCurveLoader curve="Rose Four" size={100} color="var(--brand)" />
    </div>
  );
}

const FlowDiagram = dynamic(
  () => import("@/components/multi-client/flow-diagram").then((flowDiagramModule) => flowDiagramModule.FlowDiagram),
  { ssr: false, loading: DiagramLoader },
);

export function FlowDiagramDynamic({ diagramKey }: { diagramKey: MultiClientDiagramKey }) {
  return (
    <div style={{ height: MULTI_CLIENT_DIAGRAM_HEIGHTS[diagramKey] }}>
      <FlowDiagram diagramKey={diagramKey} />
    </div>
  );
}
