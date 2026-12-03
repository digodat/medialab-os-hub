"use client";

/* eslint-disable @next/next/no-img-element -- local static product logos */

import {
  createContext,
  Fragment,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from "react";
import {
  Background,
  BackgroundVariant,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  ArrowsPointingInIcon,
  MagnifyingGlassMinusIcon,
  MagnifyingGlassPlusIcon,
  QuestionMarkCircleIcon,
} from "@heroicons/react/24/outline";

import { useLocale } from "next-intl";

import { pick, type L10n } from "@/i18n/config";
import { useL10n } from "@/i18n/use-l10n";
import { cn } from "@/lib/utils";
import {
  MULTI_CLIENT_DIAGRAM_HEIGHTS,
  type MultiClientDiagramKey,
} from "@/lib/multi-client/multi-client-diagram-keys";
import {
  MULTI_CLIENT_DIAGRAMS,
  type ClientStatus,
  type FlowDiagramSpec,
  type FlowEdgeSpec,
  type FlowNodeSpec,
  type DecisionNodeSpec,
  type GroupNodeSpec,
  type MembershipNodeSpec,
  type NodeAnchor,
  type RoleTone,
  type ServiceNodeSpec,
  type StatusNodeSpec,
} from "@/lib/multi-client/multi-client-diagrams";

type NodeData<Spec extends FlowNodeSpec> = { spec: Spec };

const HoveredNodeContext = createContext<string | null>(null);

const ANCHORS: {
  name: NodeAnchor;
  position: Position;
  offset?: { top?: string; left?: string };
}[] = [
  { name: "top", position: Position.Top },
  { name: "top-left", position: Position.Top, offset: { left: "28%" } },
  { name: "top-right", position: Position.Top, offset: { left: "72%" } },
  { name: "bottom", position: Position.Bottom },
  { name: "bottom-left", position: Position.Bottom, offset: { left: "28%" } },
  { name: "bottom-right", position: Position.Bottom, offset: { left: "72%" } },
  { name: "left", position: Position.Left },
  { name: "left-hi", position: Position.Left, offset: { top: "28%" } },
  { name: "left-lo", position: Position.Left, offset: { top: "72%" } },
  { name: "right", position: Position.Right },
  { name: "right-hi", position: Position.Right, offset: { top: "28%" } },
  { name: "right-lo", position: Position.Right, offset: { top: "72%" } },
];

const handleClass = "!h-1.5 !w-1.5 !min-w-0 !border-0 !bg-transparent";

const sourceHandleId = (anchor: NodeAnchor) => `${anchor}-source`;
const targetHandleId = (anchor: NodeAnchor) => `${anchor}-target`;

function NodeHandles() {
  return (
    <>
      {ANCHORS.map((anchor) => (
        <Fragment key={anchor.name}>
          <Handle
            id={sourceHandleId(anchor.name)}
            type="source"
            position={anchor.position}
            className={handleClass}
            style={anchor.offset}
          />
          <Handle
            id={targetHandleId(anchor.name)}
            type="target"
            position={anchor.position}
            className={handleClass}
            style={anchor.offset}
          />
        </Fragment>
      ))}
    </>
  );
}

function useHoverClasses(nodeId: string) {
  const hoveredNodeId = useContext(HoveredNodeContext);
  if (hoveredNodeId === null) return undefined;
  return nodeId === hoveredNodeId
    ? "border-brand/60 shadow-md ring-2 ring-brand/40"
    : "opacity-70";
}

const cardClass =
  "rounded-xl border border-foreground/10 bg-white/70 shadow-sm backdrop-blur-sm transition-all duration-150 hover:border-brand/40 hover:shadow-md";

function hasDetail(spec: FlowNodeSpec) {
  return spec.kind !== "group" && Boolean(spec.description);
}

const ROLE_TONE_STYLES: Record<RoleTone, string> = {
  admin: "border-brand/35 bg-brand-subtle/60",
  "client-manager": "border-sky-300/70 bg-sky-50/80",
  team: "",
};

const MAX_INLINE_LOGOS = 2;

function ServiceNode({ id, data }: NodeProps) {
  const { spec } = data as NodeData<ServiceNodeSpec>;
  const hoverClasses = useHoverClasses(id);
  const l = useL10n();
  const Icon = spec.icon;
  const stacksLogosAboveText = (spec.logos?.length ?? 0) > MAX_INLINE_LOGOS;
  return (
    <div
      className={cn(
        cardClass,
        "flex h-full w-full px-3 py-2",
        stacksLogosAboveText ? "flex-col justify-center gap-1.5" : "items-center gap-2.5",
        spec.roleTone && ROLE_TONE_STYLES[spec.roleTone],
        hasDetail(spec) && "cursor-pointer",
        hoverClasses,
      )}
    >
      <NodeHandles />
      {spec.logos?.length ? (
        <div className="flex shrink-0 items-center gap-1">
          {spec.logos.map((logoPath) => (
            <img key={logoPath} src={logoPath} alt="" className="h-5 w-5 object-contain" />
          ))}
        </div>
      ) : Icon ? (
        <Icon className="h-5 w-5 shrink-0 text-brand" />
      ) : null}
      <div className="min-w-0 leading-tight">
        <p className="truncate text-[13px] font-bold tracking-tight text-foreground">
          {l(spec.title)}
        </p>
        {spec.subtitle ? (
          <p className="truncate text-xs font-medium text-foreground/70">{l(spec.subtitle)}</p>
        ) : null}
      </div>
    </div>
  );
}

const STATUS_STYLES: Record<ClientStatus, { pill: string; dot: string }> = {
  provisioning: {
    pill: "border-amber-300/70 bg-amber-50/90 text-amber-800",
    dot: "bg-amber-500",
  },
  active: {
    pill: "border-emerald-300/70 bg-emerald-50/90 text-emerald-800",
    dot: "bg-emerald-500",
  },
  error: {
    pill: "border-rose-300/70 bg-rose-50/90 text-rose-800",
    dot: "bg-rose-500",
  },
};

function StatusNode({ id, data }: NodeProps) {
  const { spec } = data as NodeData<StatusNodeSpec>;
  const hoverClasses = useHoverClasses(id);
  const l = useL10n();
  const statusStyle = STATUS_STYLES[spec.status];
  return (
    <div
      className={cn(
        "flex h-full w-full cursor-pointer items-center justify-center gap-2 rounded-full border shadow-sm transition-all duration-150 hover:shadow-md",
        statusStyle.pill,
        hoverClasses,
      )}
    >
      <NodeHandles />
      <span className={cn("h-2 w-2 rounded-full", statusStyle.dot)} />
      <span className="text-xs font-bold">{l(spec.title)}</span>
    </div>
  );
}

function MembershipNode({ id, data }: NodeProps) {
  const { spec } = data as NodeData<MembershipNodeSpec>;
  const hoverClasses = useHoverClasses(id);
  const l = useL10n();
  return (
    <div
      className={cn(
        cardClass,
        "flex h-full w-full cursor-pointer flex-col justify-center gap-2.5 px-4 py-3",
        hoverClasses,
      )}
    >
      <NodeHandles />
      <div className="leading-tight">
        <p className="text-[13px] font-bold tracking-tight text-foreground">{l(spec.title)}</p>
        <p className="font-mono text-[11px] font-medium text-foreground/70">{l(spec.subtitle)}</p>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {l(spec.pills).map((pill) => (
          <span
            key={pill}
            className="rounded-full border border-brand/20 bg-brand-subtle/70 px-2 py-0.5 text-[11px] font-semibold text-brand"
          >
            {pill}
          </span>
        ))}
      </div>
    </div>
  );
}

const groupHeaderClass =
  "text-[11px] font-bold uppercase tracking-wide text-foreground/75";

function GroupNode({ data }: NodeProps) {
  const { spec } = data as NodeData<GroupNodeSpec>;
  const l = useL10n();
  return (
    <div className="relative h-full w-full">
      {spec.stacked ? (
        <>
          <div className="absolute inset-0 translate-x-3 translate-y-3 rounded-2xl border-[1.5px] border-dashed border-foreground/25" />
          <div className="absolute inset-0 translate-x-1.5 translate-y-1.5 rounded-2xl border-[1.5px] border-dashed border-foreground/35 bg-white/10" />
        </>
      ) : null}
      <div className="absolute inset-0 rounded-2xl border-[1.5px] border-dashed border-foreground/50 bg-white/30">
        <NodeHandles />
        <span className={cn("absolute left-4 top-3", groupHeaderClass)}>{l(spec.title)}</span>
      </div>
    </div>
  );
}

function DecisionNode({ id, data }: NodeProps) {
  const { spec } = data as NodeData<DecisionNodeSpec>;
  const hoverClasses = useHoverClasses(id);
  const l = useL10n();
  return (
    <div
      className={cn(
        "flex h-full w-full cursor-pointer items-center justify-center gap-2 rounded-full border-[1.5px] border-dashed border-brand/50 bg-brand-subtle/60 px-4 shadow-sm transition-all duration-150 hover:shadow-md",
        hoverClasses,
      )}
    >
      <NodeHandles />
      <QuestionMarkCircleIcon className="h-5 w-5 shrink-0 text-brand" />
      <span className="text-[13px] font-bold tracking-tight text-foreground">{l(spec.title)}</span>
    </div>
  );
}

const nodeTypes = {
  service: ServiceNode,
  status: StatusNode,
  membership: MembershipNode,
  decision: DecisionNode,
  group: GroupNode,
};

function toFlowNode(spec: FlowNodeSpec): Node {
  return {
    id: spec.id,
    type: spec.kind,
    position: { x: spec.x, y: spec.y },
    data: { spec },
    style: {
      width: spec.width,
      height: spec.height,
      zIndex: spec.kind === "group" ? 0 : 10,
    },
  };
}

const brandColor = "var(--brand)";
const dimmedBrandColor = "color-mix(in srgb, var(--brand) 40%, transparent)";

type EdgeEmphasis = "base" | "emphasized" | "dimmed";

const EDGE_STROKES: Record<EdgeEmphasis, { strokeWidth: number; strokeOpacity: number }> = {
  base: { strokeWidth: 1.5, strokeOpacity: 0.55 },
  emphasized: { strokeWidth: 2.5, strokeOpacity: 1 },
  dimmed: { strokeWidth: 1.5, strokeOpacity: 0.32 },
};

function arrowMarker(emphasis: EdgeEmphasis) {
  return {
    type: MarkerType.ArrowClosed,
    color: emphasis === "dimmed" ? dimmedBrandColor : brandColor,
    width: 16,
    height: 16,
  };
}

function toFlowEdge(
  spec: FlowEdgeSpec,
  label: string | undefined,
  emphasis: EdgeEmphasis,
  dotMarkerIds: Record<"visible" | "dimmed", string>,
): Edge {
  const isTwoWay = spec.direction === "two-way";
  const dotMarkerId = emphasis === "dimmed" ? dotMarkerIds.dimmed : dotMarkerIds.visible;
  return {
    id: spec.id,
    source: spec.source,
    target: spec.target,
    sourceHandle: sourceHandleId(spec.from),
    targetHandle: targetHandleId(spec.to),
    type: "smoothstep",
    pathOptions: { borderRadius: 20, stepPosition: spec.stepPosition },
    animated: !isTwoWay,
    markerStart: isTwoWay ? arrowMarker(emphasis) : dotMarkerId,
    markerEnd: arrowMarker(emphasis),
    style: { stroke: brandColor, ...EDGE_STROKES[emphasis] },
    label,
    labelStyle: {
      fontSize: 11,
      fontWeight: 600,
      fill: "color-mix(in srgb, var(--foreground) 75%, transparent)",
    },
    labelShowBg: true,
    labelBgStyle: { fill: "var(--app-background)", fillOpacity: 0.95 },
    labelBgPadding: [6, 3],
    labelBgBorderRadius: 999,
  } as Edge;
}

function edgeEmphasis(spec: FlowEdgeSpec, hoveredNodeId: string | null): EdgeEmphasis {
  if (hoveredNodeId === null) return "base";
  return spec.source === hoveredNodeId || spec.target === hoveredNodeId
    ? "emphasized"
    : "dimmed";
}

function DotMarkerDefs({ visibleId, dimmedId }: { visibleId: string; dimmedId: string }) {
  return (
    <svg aria-hidden="true" style={{ position: "absolute", width: 0, height: 0 }}>
      <defs>
        {[
          { id: visibleId, opacity: 0.55 },
          { id: dimmedId, opacity: 0.32 },
        ].map((marker) => (
          <marker
            key={marker.id}
            id={marker.id}
            markerWidth="5"
            markerHeight="5"
            refX="2.5"
            refY="2.5"
            markerUnits="userSpaceOnUse"
            orient="auto"
          >
            <circle cx="2.5" cy="2.5" r="2.5" fill={brandColor} fillOpacity={marker.opacity} />
          </marker>
        ))}
      </defs>
    </svg>
  );
}

const FIT_VIEW_OPTIONS = { padding: 0.08, maxZoom: 1 };
const ZOOMABLE_MAX_ZOOM = 2.5;
const ZOOM_ANIMATION = { duration: 250 };

const zoomButtonClass =
  "inline-flex h-8 w-8 items-center justify-center rounded-full border border-foreground/10 bg-white/80 text-foreground/60 shadow-sm backdrop-blur-sm transition-colors hover:border-brand/40 hover:text-brand";

const ZOOM_LABELS: Record<"zoomIn" | "zoomOut" | "fitView", L10n> = {
  zoomIn: { es: "Acercar", en: "Zoom in", pt: "Aproximar" },
  zoomOut: { es: "Alejar", en: "Zoom out", pt: "Afastar" },
  fitView: {
    es: "Ver el diagrama completo",
    en: "View the full diagram",
    pt: "Ver o diagrama completo",
  },
};

function ZoomControls() {
  const { zoomIn, zoomOut, fitView } = useReactFlow();
  const l = useL10n();
  return (
    <div className="absolute right-3 top-3 z-40 flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => void zoomIn(ZOOM_ANIMATION)}
        aria-label={l(ZOOM_LABELS.zoomIn)}
        title={l(ZOOM_LABELS.zoomIn)}
        className={zoomButtonClass}
      >
        <MagnifyingGlassPlusIcon className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => void zoomOut(ZOOM_ANIMATION)}
        aria-label={l(ZOOM_LABELS.zoomOut)}
        title={l(ZOOM_LABELS.zoomOut)}
        className={zoomButtonClass}
      >
        <MagnifyingGlassMinusIcon className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => void fitView({ ...FIT_VIEW_OPTIONS, ...ZOOM_ANIMATION })}
        aria-label={l(ZOOM_LABELS.fitView)}
        title={l(ZOOM_LABELS.fitView)}
        className={zoomButtonClass}
      >
        <ArrowsPointingInIcon className="h-4 w-4" />
      </button>
    </div>
  );
}

function DetailPopover({ spec }: { spec: FlowNodeSpec }) {
  const l = useL10n();
  if (spec.kind === "group" || !spec.description) return null;
  const details = spec.details ? l(spec.details) : [];
  return (
    <div className="w-[320px] max-w-[90vw] rounded-xl border border-foreground/10 bg-white/85 px-4 py-3 text-left shadow-lg backdrop-blur-md">
      <p className="text-sm font-bold tracking-tight text-foreground">
        {l(spec.title)}
      </p>
      <p className="mt-1 text-[13px] leading-relaxed text-foreground/60">{l(spec.description)}</p>
      {details.length ? (
        <ul className="mt-3 space-y-1.5 border-t border-foreground/10 pt-2.5">
          {details.map((detail) => (
            <li key={detail} className="flex gap-2 text-[12px] leading-relaxed text-foreground/60">
              <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-brand" />
              {detail}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function FlowDiagramCanvas({ diagram, height }: { diagram: FlowDiagramSpec; height: number }) {
  const { fitView } = useReactFlow();
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  // Locale (not the useL10n resolver) keeps the edge memo stable between renders.
  const locale = useLocale();

  const instanceId = useId().replace(/[^a-zA-Z0-9]/g, "");
  const dotMarkerIds = useMemo(
    () => ({ visible: `flow-dot-${instanceId}`, dimmed: `flow-dot-dim-${instanceId}` }),
    [instanceId],
  );

  const nodes = useMemo(
    () =>
      diagram.nodes.map((spec) => ({
        ...toFlowNode(spec),
        selected: spec.id === selectedNodeId,
      })),
    [diagram.nodes, selectedNodeId],
  );

  const edges = useMemo(
    () =>
      diagram.edges.map((spec) =>
        toFlowEdge(
          spec,
          spec.label ? pick(spec.label, locale) : undefined,
          edgeEmphasis(spec, hoveredNodeId),
          dotMarkerIds,
        ),
      ),
    [diagram.edges, hoveredNodeId, dotMarkerIds, locale],
  );

  const selectedSpec = diagram.nodes.find((spec) => spec.id === selectedNodeId);
  const isViewportInteractive = Boolean(diagram.zoomable) && selectedNodeId === null;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const resizeObserver = new ResizeObserver(() => {
      void fitView(FIT_VIEW_OPTIONS);
    });
    resizeObserver.observe(container);
    return () => resizeObserver.disconnect();
  }, [fitView]);

  useEffect(() => {
    if (selectedNodeId === null) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedNodeId(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [selectedNodeId]);

  const handleNodeClick = useCallback(
    (_event: ReactMouseEvent, clickedNode: Node) => {
      setSelectedNodeId((currentId) => {
        if (currentId !== null) return null;
        const clickedSpec = diagram.nodes.find((spec) => spec.id === clickedNode.id);
        return clickedSpec && hasDetail(clickedSpec) ? clickedSpec.id : null;
      });
    },
    [diagram.nodes],
  );

  const handleNodeMouseEnter = useCallback((_event: ReactMouseEvent, node: Node) => {
    setHoveredNodeId(node.type === "group" ? null : node.id);
  }, []);
  const handleNodeMouseLeave = useCallback(() => setHoveredNodeId(null), []);
  const handlePaneClick = useCallback(() => setSelectedNodeId(null), []);

  return (
    <div
      ref={containerRef}
      className="relative overflow-hidden rounded-2xl border border-foreground/10 bg-[var(--app-background)]"
      style={{ height }}
    >
      <DotMarkerDefs visibleId={dotMarkerIds.visible} dimmedId={dotMarkerIds.dimmed} />
      <HoveredNodeContext.Provider value={hoveredNodeId}>
        <ReactFlow
          className="arch-flow"
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodeClick={handleNodeClick}
          onNodeMouseEnter={handleNodeMouseEnter}
          onNodeMouseLeave={handleNodeMouseLeave}
          onPaneClick={handlePaneClick}
          fitView
          fitViewOptions={FIT_VIEW_OPTIONS}
          minZoom={0.2}
          maxZoom={diagram.zoomable ? ZOOMABLE_MAX_ZOOM : 1}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable={false}
          panOnDrag={isViewportInteractive}
          panOnScroll={false}
          zoomOnScroll={false}
          zoomOnPinch={isViewportInteractive}
          zoomOnDoubleClick={isViewportInteractive}
          preventScrolling={false}
          proOptions={{ hideAttribution: true }}
        >
          <Background
            variant={BackgroundVariant.Dots}
            gap={22}
            size={1.5}
            color="var(--brand-subtle)"
            bgColor="var(--app-background)"
          />
        </ReactFlow>
      </HoveredNodeContext.Provider>
      {diagram.zoomable ? <ZoomControls /> : null}
      {selectedSpec ? (
        <div className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center p-6">
          <div className="pointer-events-auto max-h-full overflow-y-auto rounded-xl">
            <DetailPopover spec={selectedSpec} />
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function FlowDiagram({ diagramKey }: { diagramKey: MultiClientDiagramKey }) {
  return (
    <ReactFlowProvider>
      <FlowDiagramCanvas
        diagram={MULTI_CLIENT_DIAGRAMS[diagramKey]}
        height={MULTI_CLIENT_DIAGRAM_HEIGHTS[diagramKey]}
      />
    </ReactFlowProvider>
  );
}
