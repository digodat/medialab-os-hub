"use client";

import { useState } from "react";

import { FlowDiagramDynamic } from "@/components/multi-client/flow-diagram-dynamic";
import type { MultiClientDiagramKey } from "@/lib/multi-client/multi-client-diagram-keys";
import { cn } from "@/lib/utils";

type ArchitectureView = {
  id: string;
  label: string;
  diagramKey: MultiClientDiagramKey;
  hint: string;
};

const VIEWS: ArchitectureView[] = [
  {
    id: "simple",
    label: "Visión general",
    diagramKey: "architectureSimple",
    hint: "Hacé clic en un módulo para ver qué hace.",
  },
  {
    id: "deep-dive",
    label: "Detalle técnico",
    diagramKey: "architecture",
    hint: "Usá pinch, Ctrl o Cmd + rueda o los botones para hacer zoom. Hacé clic en un componente para ver el detalle.",
  },
];

export function ArchitectureTabs() {
  const [activeViewId, setActiveViewId] = useState(VIEWS[0].id);
  const activeView = VIEWS.find((view) => view.id === activeViewId) ?? VIEWS[0];

  return (
    <div className="space-y-3">
      <div role="tablist" aria-label="Nivel de detalle del diagrama" className="flex gap-2">
        {VIEWS.map((view) => {
          const isActive = view.id === activeView.id;
          return (
            <button
              key={view.id}
              type="button"
              role="tab"
              id={`architecture-tab-${view.id}`}
              aria-selected={isActive}
              aria-controls="architecture-tabpanel"
              onClick={() => setActiveViewId(view.id)}
              className={cn(
                "cursor-pointer rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors",
                isActive
                  ? "border-brand/40 bg-brand-subtle text-brand"
                  : "border-foreground/10 bg-white/50 text-foreground/60 hover:border-brand/40 hover:text-brand",
              )}
            >
              {view.label}
            </button>
          );
        })}
      </div>
      <div
        role="tabpanel"
        id="architecture-tabpanel"
        aria-labelledby={`architecture-tab-${activeView.id}`}
        className="space-y-2"
      >
        <FlowDiagramDynamic key={activeView.diagramKey} diagramKey={activeView.diagramKey} />
        <p className="text-sm leading-relaxed text-foreground/45">{activeView.hint}</p>
      </div>
    </div>
  );
}
