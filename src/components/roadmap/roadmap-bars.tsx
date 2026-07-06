"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { RoadmapDialogsContext } from "@/components/roadmap/roadmap-dialogs-context";
import { RoadmapDialogHost } from "@/components/roadmap/roadmap-dialog-host";
import type { RoadmapBarItem } from "@/components/roadmap/roadmap-types";
import { cn } from "@/lib/utils";
import { BAR_H, STATUS_STYLES } from "@/lib/roadmap/roadmap-data";

export type { RoadmapBarItem } from "@/components/roadmap/roadmap-types";

const RoadmapSelectContext = createContext<(bar: RoadmapBarItem) => void>(
  () => {},
);

const RoadmapMilestoneContext = createContext<{
  openSecurityMeeting: () => void;
}>({
  openSecurityMeeting: () => {},
});

export function useRoadmapMilestone() {
  return useContext(RoadmapMilestoneContext);
}

type HoverState = {
  hoveredId: string | null;
  setHoveredId: (id: string | null) => void;
};

const RoadmapHoverContext = createContext<HoverState>({
  hoveredId: null,
  setHoveredId: () => {},
});

function useRoadmapHover(): HoverState {
  return useContext(RoadmapHoverContext);
}

// Adjacency map (epic id -> ids it is connected to via dependency arrows, in
// either direction). Used to highlight tasks linked to the hovered one.
const RoadmapRelationsContext = createContext<Record<string, string[]>>({});

function useRoadmapRelations(): Record<string, string[]> {
  return useContext(RoadmapRelationsContext);
}

// Connector (dependency curve) and arrowhead data, tagged with the source/target
// epic ids so the hover layer can tell which ones belong to the hovered task.
export type RoadmapConnector = {
  id: string;
  d: string;
  from: string;
  to: string;
};

export type RoadmapArrowhead = {
  id: string;
  from: string;
  to: string;
  leftPct: number;
  top: number;
};

// Wraps the whole chart. Dialogs render inside .roadmap-box (sharp overlay);
// the chart layer is blurred via CSS when a dialog is open.
export function RoadmapInteractive({
  children,
  relations = {},
}: {
  children: ReactNode;
  relations?: Record<string, string[]>;
}) {
  const [selected, setSelected] = useState<RoadmapBarItem | null>(null);
  const [securityMeetingOpen, setSecurityMeetingOpen] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const scopeRef = useRef<HTMLDivElement>(null);
  const dialogOpen = selected !== null || securityMeetingOpen;

  // Forward wheel gestures outside the chart box to the gantt scroller on both
  // axes. The page uses ScrollLock, so scrolling over the legend or padding
  // must still pan the chart vertically and/or horizontally as appropriate.
  useEffect(() => {
    function onWheel(event: WheelEvent) {
      if (selected || securityMeetingOpen) return;

      const scroller = scopeRef.current?.querySelector<HTMLElement>(
        "[data-roadmap-scroll]",
      );
      if (!scroller) return;

      // Native overflow scroll when the pointer is over the chart container.
      if (event.target instanceof Node && scroller.contains(event.target)) {
        return;
      }

      const deltaX = event.shiftKey ? event.deltaY : event.deltaX;
      const deltaY = event.shiftKey ? 0 : event.deltaY;
      if (deltaX === 0 && deltaY === 0) return;

      const prevLeft = scroller.scrollLeft;
      const prevTop = scroller.scrollTop;
      scroller.scrollLeft += deltaX;
      scroller.scrollTop += deltaY;

      if (
        scroller.scrollLeft !== prevLeft ||
        scroller.scrollTop !== prevTop
      ) {
        event.preventDefault();
      }
    }

    window.addEventListener("wheel", onWheel, { passive: false, capture: true });
    return () =>
      window.removeEventListener("wheel", onWheel, { capture: true });
  }, [selected, securityMeetingOpen]);

  // On mount, scroll the chart so the "today" marker sits in the middle of the
  // visible area instead of starting pinned to the left edge.
  useEffect(() => {
    const scroller = scopeRef.current?.querySelector<HTMLElement>(
      "[data-roadmap-scroll]",
    );
    const today = scroller?.querySelector<HTMLElement>("[data-roadmap-today]");
    if (!scroller || !today) {
      return;
    }
    const scrollerRect = scroller.getBoundingClientRect();
    const todayRect = today.getBoundingClientRect();
    const todayCenter =
      todayRect.left - scrollerRect.left + scroller.scrollLeft + todayRect.width / 2;
    scroller.scrollLeft = todayCenter - scroller.clientWidth / 2;
  }, []);

  return (
    <RoadmapDialogsContext.Provider
      value={{
        selected,
        securityMeetingOpen,
        closeTask: () => setSelected(null),
        closeSecurityMeeting: () => setSecurityMeetingOpen(false),
      }}
    >
      <RoadmapSelectContext.Provider value={setSelected}>
        <RoadmapMilestoneContext.Provider
          value={{ openSecurityMeeting: () => setSecurityMeetingOpen(true) }}
        >
          <RoadmapRelationsContext.Provider value={relations}>
            <RoadmapHoverContext.Provider value={{ hoveredId, setHoveredId }}>
              <div
                ref={scopeRef}
                className="roadmap-scope flex h-full flex-col gap-4"
                data-dialog-open={dialogOpen ? "true" : undefined}
              >
                {children}
              </div>
            </RoadmapHoverContext.Provider>
          </RoadmapRelationsContext.Provider>
        </RoadmapMilestoneContext.Provider>
      </RoadmapSelectContext.Provider>
    </RoadmapDialogsContext.Provider>
  );
}

export function RoadmapDialogLayer() {
  return <RoadmapDialogHost />;
}

export function RoadmapBars({ bars }: { bars: RoadmapBarItem[] }) {
  const select = useContext(RoadmapSelectContext);
  const { hoveredId, setHoveredId } = useRoadmapHover();
  const relations = useRoadmapRelations();

  // Tasks linked to the hovered one (via dependency arrows) stay highlighted
  // alongside it; everything else dims.
  const relatedIds =
    hoveredId !== null
      ? new Set([hoveredId, ...(relations[hoveredId] ?? [])])
      : null;

  return (
    <>
      {bars.map((bar) => {
        const styles = STATUS_STYLES[bar.status];
        const isHovered = hoveredId === bar.id;
        const isLinked = relatedIds !== null && relatedIds.has(bar.id) && !isHovered;
        const isDimmed = relatedIds !== null && !relatedIds.has(bar.id);
        return (
          <button
            key={bar.id}
            type="button"
            onClick={() => select(bar)}
            onMouseEnter={() => setHoveredId(bar.id)}
            onMouseLeave={() => setHoveredId(null)}
            className={cn(
              "absolute z-10 flex items-center gap-2 overflow-hidden rounded-md border px-2.5 text-left shadow-sm transition-all duration-150 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-brand",
              styles.bar,
              isHovered && "z-30 shadow-md ring-2 ring-brand/45",
              isLinked && "z-20 shadow-md ring-2 ring-brand/30",
              isDimmed && "opacity-40",
            )}
            style={{
              left: `calc(${bar.leftPct}% + 3px)`,
              top: bar.top,
              width: `calc(${bar.widthPct}% - 6px)`,
              height: BAR_H,
            }}
            title={`${bar.title} · ${styles.label}`}
          >
            <span
              className={cn("h-2 w-2 shrink-0 rounded-full", styles.dot)}
            />
            <span className="truncate text-xs font-medium">{bar.title}</span>
            {bar.owner ? (
              <span
                className="ml-auto flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-[9px] font-bold text-white"
                title={`Owner: ${bar.owner}`}
              >
                {bar.owner.charAt(0).toUpperCase()}
              </span>
            ) : null}
          </button>
        );
      })}
    </>
  );
}

// Dependency layer (curves + arrowheads). Lives in the client so it can react
// to the shared hover state: connectors touching the hovered task are
// emphasized (brand color, thicker) while the rest are dimmed.
export function RoadmapConnectors({
  connectors,
  arrowheads,
  totalWeeks,
  totalHeight,
}: {
  connectors: RoadmapConnector[];
  arrowheads: RoadmapArrowhead[];
  totalWeeks: number;
  totalHeight: number;
}) {
  const { hoveredId } = useRoadmapHover();
  const isActive = (from: string, to: string) =>
    hoveredId === from || hoveredId === to;

  return (
    <>
      <svg
        className="pointer-events-none absolute inset-0 z-0 text-foreground/35"
        width="100%"
        height={totalHeight}
        viewBox={`0 0 ${totalWeeks} ${totalHeight}`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {connectors.map((connector) => {
          const active = isActive(connector.from, connector.to);
          const dimmed = hoveredId !== null && !active;
          return (
            <path
              key={connector.id}
              d={connector.d}
              fill="none"
              stroke="currentColor"
              strokeWidth={active ? 2.5 : 1.5}
              strokeDasharray="4 3"
              vectorEffect="non-scaling-stroke"
              className={cn(
                "transition-[stroke-width] duration-150",
                active && "text-brand",
                dimmed && "opacity-20",
              )}
            />
          );
        })}
      </svg>

      {arrowheads.map((head) => {
        const active = isActive(head.from, head.to);
        const dimmed = hoveredId !== null && !active;
        return (
          <div
            key={head.id}
            className={cn(
              "absolute z-0 transition-opacity duration-150",
              dimmed && "opacity-20",
            )}
            style={{
              left: `${head.leftPct}%`,
              top: head.top,
              transform: "translate(-100%, -50%)",
            }}
          >
            <div
              className={cn(
                "h-0 w-0 border-y-[4px] border-l-[6px] border-y-transparent",
                active ? "border-l-brand" : "border-l-foreground/35",
              )}
            />
          </div>
        );
      })}
    </>
  );
}
