"use client";

/* eslint-disable @next/next/no-img-element -- local static brand/product SVGs */

import {
  createContext,
  Fragment,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  BackgroundVariant,
  BaseEdge,
  getNodesBounds,
  getSmoothStepPath,
  Handle,
  MarkerType,
  Position,
  useEdgesState,
  useNodesState,
  useReactFlow,
  useStoreApi,
  type Edge,
  type EdgeProps,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  ArrowPathIcon,
  BellAlertIcon,
  ClockIcon,
  CloudIcon,
  DocumentTextIcon,
  PaperAirplaneIcon,
  ServerStackIcon,
  TableCellsIcon,
  UserGroupIcon,
} from "@heroicons/react/24/outline";
import type { ComponentType, MouseEvent as ReactMouseEvent, SVGProps } from "react";
import { useTranslations } from "next-intl";
import { ArchitectureHistoryModal } from "@/components/architecture/architecture-history-modal";
import type { L10n } from "@/i18n/config";
import { useL10n } from "@/i18n/use-l10n";
import { cn } from "@/lib/utils";

type IconType = ComponentType<SVGProps<SVGSVGElement>>;

// Shared hover state so nodes and edges can react to the currently hovered node:
// the node and the edges touching it are emphasized while the rest dim out
// (mirrors the roadmap Gantt hover effect).
const HoverContext = createContext<string | null>(null);
const useHoveredId = () => useContext(HoverContext);

function hoverClasses(id: string | undefined, hoveredId: string | null) {
  if (!id || hoveredId === null) return undefined;
  return id === hoveredId
    ? "border-brand/60 shadow-md ring-2 ring-brand/40"
    : "opacity-70";
}

// rationaleTitle / rationale render an extra "Why this product?" section in the
// popup, explaining why the tool was chosen over alternatives.
// items / itemsTitle render an extra titled list inside the popup (e.g. breaking
// down a single diagram box into the underlying Cloud Functions).
// Every user-visible text field is an L10n, resolved at render time.
type PopoverItem = { name: string; description: L10n };

type ServiceData = {
  title: L10n;
  subtitle?: L10n;
  description: L10n;
  Icon?: IconType;
  logo?: string;
  iconOnly?: boolean;
  itemsTitle?: L10n;
  items?: PopoverItem[];
  rationaleTitle?: L10n;
  rationale?: L10n;
};

type GroupData = { title?: L10n; eyebrow?: L10n };
type LabelData = {
  title: L10n;
  subtitle?: L10n;
  Icon?: IconType;
  logo?: string;
  description?: L10n;
  rationaleTitle?: L10n;
  rationale?: L10n;
};
type StorageData = {
  title: L10n;
  description: L10n;
  logo?: string;
  rationaleTitle?: L10n;
  rationale?: L10n;
};
type BrandsData = {
  title: L10n;
  description: L10n;
  brands: { name: string; logo: string }[];
  /** Keep every brand pill on one row (no wrap). */
  singleRow?: boolean;
  /** Show logos only (no labels or pill chrome). */
  iconsOnly?: boolean;
};

const groupHeaderClass =
  "text-[11px] font-bold uppercase tracking-wide text-foreground/45";

// Invisible handles on all four sides so edges can attach from any direction
const HANDLE_SIDES = [
  Position.Top,
  Position.Right,
  Position.Bottom,
  Position.Left,
] as const;

const handleClass = "!h-1.5 !w-1.5 !min-w-0 !border-0 !bg-transparent";

function NodeHandles() {
  return (
    <>
      {HANDLE_SIDES.map((side) => (
        <Fragment key={side}>
          <Handle id={`${side}-s`} type="source" position={side} className={handleClass} />
          <Handle id={`${side}-t`} type="target" position={side} className={handleClass} />
        </Fragment>
      ))}
      {/* Offset right-side handles to fan out edges that would otherwise stack on
          the centered handle (e.g. three connections on "Envío de campañas"). */}
      <Handle id="right-s-hi" type="source" position={Position.Right} className={handleClass} style={{ top: "25%" }} />
      <Handle id="right-t-hi" type="target" position={Position.Right} className={handleClass} style={{ top: "25%" }} />
      <Handle id="right-s-lo" type="source" position={Position.Right} className={handleClass} style={{ top: "75%" }} />
      <Handle id="right-t-lo" type="target" position={Position.Right} className={handleClass} style={{ top: "75%" }} />
      {/* Offset top-side handles so an outgoing edge's origin dot doesn't land on
          the same point as another edge's incoming arrow (e.g. "Service Account"). */}
      <Handle id="top-s-r" type="source" position={Position.Top} className={handleClass} style={{ left: "72%" }} />
      <Handle id="top-t-r" type="target" position={Position.Top} className={handleClass} style={{ left: "72%" }} />
      {/* Offset left-side handles to separate an incoming arrow from an outgoing
          edge that would otherwise stack on the left-center (e.g. "Extracción OSS Data"). */}
      <Handle id="left-s-hi" type="source" position={Position.Left} className={handleClass} style={{ top: "28%" }} />
      <Handle id="left-t-hi" type="target" position={Position.Left} className={handleClass} style={{ top: "28%" }} />
      <Handle id="left-s-lo" type="source" position={Position.Left} className={handleClass} style={{ top: "72%" }} />
      <Handle id="left-t-lo" type="target" position={Position.Left} className={handleClass} style={{ top: "72%" }} />
    </>
  );
}

// Base card styling. Width is decided per-popup (wider when it carries an items
// list). max-h / max-w are viewport-relative so the popup always fits on screen,
// scrolling internally if the content is very tall.
const popoverClass =
  "rounded-xl border border-foreground/10 bg-white/80 px-4 py-3 text-left shadow-lg backdrop-blur-md max-h-[80vh] overflow-y-auto";

const diagramActionBtnClass =
  "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-foreground/10 bg-white/60 text-foreground/55 shadow-sm backdrop-blur-sm transition-all hover:border-brand/40 hover:text-brand";

function Popover({
  title,
  description,
  itemsTitle,
  items,
  rationaleTitle,
  rationale,
}: {
  title: L10n;
  description: L10n;
  itemsTitle?: L10n;
  items?: PopoverItem[];
  rationaleTitle?: L10n;
  rationale?: L10n;
}) {
  const l = useL10n();
  // A popup with an items list needs more room: widen it and lay the items out
  // in two columns so it doesn't grow into a tall, narrow strip.
  const hasItems = !!items && items.length > 0;
  return (
    <div
      className={cn(
        popoverClass,
        hasItems ? "w-[440px] max-w-[90vw]" : "w-[280px] max-w-[90vw]",
      )}
    >
      <p className="text-sm font-bold tracking-tight text-foreground">{l(title)}</p>
      <p className="mt-1 text-[13px] leading-relaxed text-foreground/55">{l(description)}</p>
      {hasItems && (
        <div className="mt-3 border-t border-foreground/10 pt-2.5">
          {itemsTitle && (
            <p className="text-[13px] font-bold tracking-tight text-brand">
              {l(itemsTitle)}
            </p>
          )}
          <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2.5">
            {items.map((item) => (
              <li key={item.name}>
                <p className="font-mono text-[12px] font-semibold tracking-tight text-foreground">
                  {item.name}
                </p>
                <p className="mt-0.5 text-[12px] leading-relaxed text-foreground/55">
                  {l(item.description)}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
      {rationale && (
        <div className="mt-3 border-t border-foreground/10 pt-2.5">
          <p className="text-[13px] font-bold tracking-tight text-brand">
            {rationaleTitle ? l(rationaleTitle) : null}
          </p>
          <p className="mt-1 text-[13px] leading-relaxed text-foreground/55">
            {l(rationale)}
          </p>
        </div>
      )}
    </div>
  );
}

function ServiceNode({ id, data, selected }: NodeProps) {
  const d = data as ServiceData;
  const Icon = d.Icon;
  const hoveredId = useHoveredId();
  const l = useL10n();
  return (
    <div
      className={cn(
        "flex h-full w-full items-center rounded-xl border border-foreground/10 bg-white/70 shadow-sm backdrop-blur-sm transition-all duration-150",
        d.iconOnly ? "justify-center px-2 py-2" : "gap-2 px-3 py-2",
        "hover:border-brand/40 hover:shadow-md",
        selected && "border-brand ring-2 ring-brand/30",
        hoverClasses(id, hoveredId),
      )}
    >
      <NodeHandles />
      {d.logo ? (
        <img
          src={d.logo}
          alt=""
          className={cn(
            "shrink-0 object-contain",
            d.iconOnly ? "h-6 w-6" : "h-5 w-auto",
          )}
        />
      ) : Icon ? (
        <Icon
          className={cn("shrink-0 text-brand", d.iconOnly ? "h-6 w-6" : "h-4 w-4")}
        />
      ) : null}
      {!d.iconOnly ? (
        <div className="min-w-0 leading-tight">
          <p className="truncate text-xs font-semibold tracking-tight text-foreground">
            {l(d.title)}
          </p>
          {d.subtitle && (
            <p className="truncate text-[10px] text-foreground/45">{l(d.subtitle)}</p>
          )}
        </div>
      ) : null}
    </div>
  );
}

function StorageNode({ id, data, selected }: NodeProps) {
  const d = data as StorageData;
  const hoveredId = useHoveredId();
  const l = useL10n();
  return (
    <div
      className={cn(
        "flex h-full w-full items-center gap-2 rounded-xl border border-foreground/10 bg-white/70 px-3 py-2 shadow-sm backdrop-blur-sm transition-all duration-150",
        "hover:border-brand/40 hover:shadow-md",
        selected && "border-brand ring-2 ring-brand/30",
        hoverClasses(id, hoveredId),
      )}
    >
      <NodeHandles />
      {d.logo ? (
        <img src={d.logo} alt="" className="h-5 w-auto shrink-0 object-contain" />
      ) : null}
      <p className="text-[11px] font-semibold leading-tight tracking-tight text-foreground">
        {l(d.title)}
      </p>
    </div>
  );
}

function BrandsNode({ id, data, selected }: NodeProps) {
  const d = data as BrandsData;
  const hoveredId = useHoveredId();
  return (
    <div
      className={cn(
        "flex h-full w-full flex-col justify-center gap-2 rounded-xl border border-foreground/10 bg-white/70 px-3 py-2 shadow-sm backdrop-blur-sm transition-all duration-150",
        "hover:border-brand/40 hover:shadow-md",
        selected && "border-brand ring-2 ring-brand/30",
        hoverClasses(id, hoveredId),
      )}
    >
      <NodeHandles />
      <div
        className={cn(
          "flex items-center justify-center",
          d.iconsOnly ? "gap-3" : "gap-1.5",
          d.singleRow ? "flex-nowrap" : "flex-wrap",
        )}
      >
        {d.brands.map((b) =>
          d.iconsOnly ? (
            <img
              key={b.name}
              src={b.logo}
              alt={b.name}
              className="h-8 w-auto object-contain"
            />
          ) : (
            <span
              key={b.name}
              className="flex items-center gap-1.5 rounded-full border border-foreground/10 bg-white/80 px-2.5 py-1 text-[10px] font-semibold tracking-tight text-foreground/70"
            >
              <img src={b.logo} alt="" className="h-3.5 w-auto object-contain" />
              {b.name}
            </span>
          ),
        )}
      </div>
    </div>
  );
}

function GroupNode({ data }: NodeProps) {
  const d = data as GroupData;
  const l = useL10n();
  return (
    <div className="flex h-full w-full flex-col">
      {d.eyebrow ? (
        <p className={cn("mb-2 shrink-0 text-center", groupHeaderClass)}>
          {l(d.eyebrow)}
        </p>
      ) : null}
      <div className="relative min-h-0 flex-1 rounded-2xl border border-dashed border-foreground/25 bg-white/15">
        {/* Target handle so an edge can point at the group as a whole (e.g. the
            scheduler triggering every function inside it). */}
        <Handle id="top-t" type="target" position={Position.Top} className={handleClass} />
        {d.title ? (
          <span className={cn("absolute left-4 top-3", groupHeaderClass)}>
            {l(d.title)}
          </span>
        ) : null}
      </div>
    </div>
  );
}

function LabelNode({ id, data, selected }: NodeProps) {
  const d = data as LabelData;
  const Icon = d.Icon;
  const interactive = !!d.description;
  const hoveredId = useHoveredId();
  const l = useL10n();

  // Interactive labels (GKE, Cloud SQL, ...) render as platform buttons,
  // matching the rest of the nodes but with the light gray background. Plain
  // labels keep the lightweight header look.
  if (!interactive) {
    return (
      <div className="flex items-center gap-2">
        {d.logo ? (
          <img src={d.logo} alt="" className="h-7 w-auto shrink-0 object-contain" />
        ) : Icon ? (
          <Icon className="h-7 w-7 shrink-0 text-brand" />
        ) : null}
        <div className="leading-tight">
          <p className="text-xs font-bold tracking-tight text-foreground">{l(d.title)}</p>
          {d.subtitle && (
            <p className="text-[10px] text-foreground/45">{l(d.subtitle)}</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "group flex h-full w-full cursor-pointer items-center justify-center gap-2 rounded-xl transition-all duration-150",
        hoverClasses(id, hoveredId),
      )}
    >
      {d.logo ? (
        <img src={d.logo} alt="" className="h-7 w-auto shrink-0 object-contain" />
      ) : Icon ? (
        <Icon className="h-7 w-7 shrink-0 text-brand" />
      ) : null}
      <div className="leading-tight">
        <p
          className={cn(
            "text-xs font-bold tracking-tight text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors group-hover:decoration-brand",
            selected && "text-brand decoration-brand",
          )}
        >
          {l(d.title)}
        </p>
        {d.subtitle && (
          <p className="text-[10px] text-foreground/45">{l(d.subtitle)}</p>
        )}
      </div>
    </div>
  );
}

const nodeTypes = {
  service: ServiceNode,
  storage: StorageNode,
  brands: BrandsNode,
  group: GroupNode,
  label: LabelNode,
};

const groupStyle = (w: number, h: number) => ({ width: w, height: h, zIndex: 0 });
// Higher nodes (smaller y) get a higher z-index so lower nodes never paint over them when zoom overlaps.
const nodeZIndex = (y: number) => 1000 - Math.round(y);
const boxStyle = (w: number, h: number, y: number) => ({
  width: w,
  height: h,
  zIndex: nodeZIndex(y),
});

// Same text in every locale (product names, technical labels).
const same = (value: string): L10n => ({ es: value, en: value, pt: value });

// Shared by every Cloud Functions node.
const FUNCTIONS_RATIONALE_TITLE: L10n = {
  es: "¿Por qué Cloud Functions?",
  en: "Why Cloud Functions?",
  pt: "Por que Cloud Functions?",
};
const FUNCTIONS_RATIONALE: L10n = {
  es: "Las tareas de extracción son cortas y se ejecutan por evento, así que una función serverless es más eficiente que un servicio siempre activo. Pagamos solo por ejecución y cada función escala de forma independiente según su carga.",
  en: "Extraction tasks are short and event-driven, so a serverless function is more efficient than an always-on service. We pay only per execution, and each function scales independently with its load.",
  pt: "As tarefas de extração são curtas e executadas por evento, então uma função serverless é mais eficiente que um serviço sempre ativo. Pagamos apenas por execução e cada função escala de forma independente conforme sua carga.",
};

// Horizontal lane layout (left -> right):
//   A: UI MediaLab OS  |  B: Cloud SQL  |  C: Cloud Functions  |  D: sources/sinks
// Shared services (Secret Manager / Service Account) and outputs sit on a lower
// band. Rows are aligned across lanes so most edges stay short and parallel.
const NODES: Node[] = [
  // Group containers (rendered behind everything)
  {
    id: "g_ui",
    type: "group",
    position: { x: 40, y: 118 },
    data: { eyebrow: same("Next.js Frontend") },
    draggable: false,
    selectable: false,
    style: groupStyle(272, 327),
  },
  {
    id: "g_sql",
    type: "group",
    position: { x: 372, y: 118 },
    data: {
      eyebrow: { es: "Base de Datos", en: "Database", pt: "Banco de Dados" },
    },
    draggable: false,
    selectable: false,
    style: groupStyle(232, 327),
  },
  {
    id: "g_fn",
    type: "group",
    position: { x: 700, y: 148 },
    data: { title: same("Cloud Functions") },
    draggable: false,
    selectable: false,
    style: groupStyle(236, 258),
  },

  // Lane headers
  {
    id: "l_gke",
    type: "label",
    // Vertically centered in the UI header band (dashed top ~y142 → SSO/IAP at y188).
    position: { x: 101, y: 147 },
    data: {
      title: same("GKE"),
      subtitle: same("Kubernetes"),
      logo: "/logos/google-kubernetes-engine.svg",
      description: {
        es: "Google Kubernetes Engine (GKE): clúster de Kubernetes que aloja la UI de Media Ledger.",
        en: "Google Kubernetes Engine (GKE): the Kubernetes cluster that hosts the Media Ledger UI.",
        pt: "Google Kubernetes Engine (GKE): cluster Kubernetes que hospeda a UI do Media Ledger.",
      },
      rationaleTitle: {
        es: "¿Por qué GKE?",
        en: "Why GKE?",
        pt: "Por que GKE?",
      },
      rationale: {
        es: "Decisión de negocio de Falabella para alinear la plataforma con su estándar operativo: la UI deja de correr en Cloud Run y pasa a GKE. El clúster, el despliegue y la operación están a cargo del equipo de infraestructura de Falabella; la aplicación mantiene la misma imagen Docker y lógica de negocio.",
        en: "A Falabella business decision to align the platform with its operating standard: the UI moves from Cloud Run to GKE. Falabella's infrastructure team owns the cluster, deployment and operations; the application keeps the same Docker image and business logic.",
        pt: "Decisão de negócio da Falabella para alinhar a plataforma ao seu padrão operacional: a UI deixa de rodar no Cloud Run e passa para o GKE. O cluster, o deploy e a operação ficam a cargo do time de infraestrutura da Falabella; a aplicação mantém a mesma imagem Docker e a mesma lógica de negócio.",
      },
    },
    draggable: false,
    style: boxStyle(150, 36, 147),
  },
  {
    id: "l_cloudsql",
    type: "label",
    // Same header band as GKE (dashed top ~y142 → first table row at y188).
    position: { x: 403, y: 147 },
    data: {
      title: same("Cloud SQL"),
      subtitle: same("(PostgreSQL)"),
      logo: "/logos/cloud-sql.svg",
      description: {
        es: "Base de datos PostgreSQL administrada. Almacena usuarios, actividades, alertas y campañas de la plataforma.",
        en: "Managed PostgreSQL database. Stores the platform's users, activities, alerts and campaigns.",
        pt: "Banco de dados PostgreSQL gerenciado. Armazena usuários, atividades, alertas e campanhas da plataforma.",
      },
      rationaleTitle: {
        es: "¿Por qué Cloud SQL?",
        en: "Why Cloud SQL?",
        pt: "Por que Cloud SQL?",
      },
      rationale: {
        es: "En vez de auto-gestionar PostgreSQL en una VM, nos da backups, alta disponibilidad y parches automáticos. Frente a Firestore mantenemos un modelo relacional, que encaja mejor con los datos estructurados y los joins que necesita la plataforma.",
        en: "Instead of self-managing PostgreSQL on a VM, it gives us automatic backups, high availability and patching. Compared with Firestore, we keep a relational model, which better fits the structured data and joins the platform needs.",
        pt: "Em vez de autogerenciar o PostgreSQL em uma VM, ele nos dá backups, alta disponibilidade e patches automáticos. Em relação ao Firestore, mantemos um modelo relacional, que se encaixa melhor nos dados estruturados e nos joins de que a plataforma precisa.",
      },
    },
    draggable: false,
    style: boxStyle(170, 36, 147),
  },

  // Edge lane — vertical stack left of GKE, then into SSO/IAP
  {
    id: "usuarios",
    type: "service",
    position: { x: -76, y: 14 },
    data: {
      title: { es: "Usuarios", en: "Users", pt: "Usuários" },
      Icon: UserGroupIcon,
      iconOnly: true,
      description: {
        es: "Miembros del equipo que acceden a Media Ledger desde el navegador. Aunque la herramienta es de uso interno, el tráfico entra por internet hacia el load balancer público.",
        en: "Team members who access Media Ledger from the browser. Although the tool is for internal use, traffic comes in over the internet to the public load balancer.",
        pt: "Membros do time que acessam o Media Ledger pelo navegador. Embora a ferramenta seja de uso interno, o tráfego entra pela internet até o load balancer público.",
      },
    },
    style: boxStyle(44, 44, 14),
  },
  {
    id: "https_lb",
    type: "service",
    position: { x: -148, y: 90 },
    data: {
      title: same("HTTPS Load Balancer"),
      logo: "/logos/cloud-load-balancing.svg",
      description: {
        es: "Punto de entrada HTTPS hacia el backend en GKE. Termina TLS, distribuye el tráfico al servicio y habilita Cloud Armor e IAP en el backend.",
        en: "HTTPS entry point to the GKE backend. It terminates TLS, distributes traffic to the service and enables Cloud Armor and IAP on the backend.",
        pt: "Ponto de entrada HTTPS para o backend no GKE. Termina o TLS, distribui o tráfego para o serviço e habilita o Cloud Armor e o IAP no backend.",
      },
      rationaleTitle: {
        es: "¿Por qué un Load Balancer?",
        en: "Why a Load Balancer?",
        pt: "Por que um Load Balancer?",
      },
      rationale: {
        es: "Es el patrón estándar en GCP para producción con GKE + IAP + WAF: sin load balancer no se monta Cloud Armor en el borde. En producción el acceso no usa una URL directa al clúster, sino el dominio del load balancer con WAF e IAP.",
        en: "It is the standard GCP pattern for production with GKE + IAP + WAF: without a load balancer, Cloud Armor can't be set up at the edge. In production, access doesn't use a direct URL to the cluster but the load balancer's domain, with WAF and IAP.",
        pt: "É o padrão em GCP para produção com GKE + IAP + WAF: sem load balancer não é possível montar o Cloud Armor na borda. Em produção, o acesso não usa uma URL direta para o cluster, e sim o domínio do load balancer com WAF e IAP.",
      },
    },
    style: boxStyle(188, 44, 90),
  },
  {
    id: "cloud_armor",
    type: "service",
    position: { x: -138, y: 186 },
    data: {
      title: same("Cloud Armor"),
      subtitle: same("WAF"),
      logo: "/logos/cloud-armor.svg",
      description: {
        es: "Firewall de aplicaciones web en el load balancer. Filtra tráfico malicioso (OWASP, bots, rate limiting) antes de que llegue a IAP y a la app.",
        en: "Web application firewall on the load balancer. It filters malicious traffic (OWASP, bots, rate limiting) before it reaches IAP and the app.",
        pt: "Firewall de aplicações web no load balancer. Filtra tráfego malicioso (OWASP, bots, rate limiting) antes que chegue ao IAP e à app.",
      },
      rationaleTitle: {
        es: "¿Por qué Cloud Armor?",
        en: "Why Cloud Armor?",
        pt: "Por que Cloud Armor?",
      },
      rationale: {
        es: "Capa de defensa en profundidad aun con herramienta interna: corta escaneos y payloads sospechosos antes de autenticación. Arranca con reglas managed OWASP; reglas custom se agregan cuando seguridad lo defina.",
        en: "A defense-in-depth layer even for an internal tool: it blocks scans and suspicious payloads before authentication. It starts with managed OWASP rules; custom rules are added once security defines them.",
        pt: "Camada de defesa em profundidade mesmo sendo uma ferramenta interna: bloqueia varreduras e payloads suspeitos antes da autenticação. Começa com regras gerenciadas OWASP; regras customizadas são adicionadas quando segurança as definir.",
      },
    },
    style: boxStyle(168, 44, 186),
  },

  // Lane A — UI MediaLab OS (order aligned with the tables they touch)
  {
    id: "sso_iap",
    type: "service",
    position: { x: 62, y: 188 },
    data: {
      title: same("SSO / IAP"),
      logo: "/logos/identity-aware-proxy.svg",
      description: {
        es: "Capa de acceso que autentica al equipo contra la Tabla Usuarios después del filtrado de Cloud Armor. El mecanismo concreto (Identity-Aware Proxy o SSO corporativo de Google Workspace) aún no está definido.",
        en: "Access layer that authenticates the team against the Users table after Cloud Armor filtering. The exact mechanism (Identity-Aware Proxy or Google Workspace corporate SSO) is not defined yet.",
        pt: "Camada de acesso que autentica o time contra a Tabela Usuários depois da filtragem do Cloud Armor. O mecanismo concreto (Identity-Aware Proxy ou SSO corporativo do Google Workspace) ainda não está definido.",
      },
      rationaleTitle: {
        es: "¿Por qué un gate de acceso gestionado?",
        en: "Why a managed access gate?",
        pt: "Por que um gate de acesso gerenciado?",
      },
      rationale: {
        es: "Delegamos la autenticación en un servicio gestionado (IAP o SSO corporativo) en lugar de implementar login propio: no manejamos contraseñas ni sesiones, se integra con las cuentas de la organización y la autorización se aplica antes de que el tráfico llegue a la app.",
        en: "We delegate authentication to a managed service (IAP or corporate SSO) instead of building our own login: we don't handle passwords or sessions, it integrates with the organization's accounts, and authorization is enforced before traffic reaches the app.",
        pt: "Delegamos a autenticação a um serviço gerenciado (IAP ou SSO corporativo) em vez de implementar login próprio: não lidamos com senhas nem sessões, ele se integra às contas da organização e a autorização é aplicada antes que o tráfego chegue à app.",
      },
    },
    style: boxStyle(228, 40, 188),
  },
  {
    id: "logs_actividades",
    type: "service",
    position: { x: 62, y: 238 },
    data: {
      title: {
        es: "Logs de Actividades",
        en: "Activity Logs",
        pt: "Logs de Atividades",
      },
      Icon: DocumentTextIcon,
      description: {
        es: "Persiste cada acción del usuario en la Tabla Actividades para auditoría.",
        en: "Saves every user action to the Activities table for auditing.",
        pt: "Persiste cada ação do usuário na Tabela Atividades para auditoria.",
      },
    },
    style: boxStyle(228, 40, 238),
  },
  {
    id: "logica_alertas",
    type: "service",
    position: { x: 62, y: 288 },
    data: {
      title: {
        es: "Lógica de Alertas",
        en: "Alert Logic",
        pt: "Lógica de Alertas",
      },
      Icon: BellAlertIcon,
      description: {
        es: "Evalúa condiciones sobre los datos y dispara notificaciones a Teams y Gmail.",
        en: "Evaluates conditions on the data and triggers notifications to Teams and Gmail.",
        pt: "Avalia condições sobre os dados e dispara notificações para Teams e Gmail.",
      },
    },
    style: boxStyle(228, 40, 288),
  },
  {
    id: "envio_campanas",
    type: "service",
    position: { x: 62, y: 338 },
    data: {
      title: {
        es: "Envío de campañas",
        en: "Campaign deployment",
        pt: "Envio de campanhas",
      },
      Icon: PaperAirplaneIcon,
      description: {
        es: "Publica campañas hacia Google Ads, Meta y TikTok usando la Service Account. El sistema opera tres mercados independientes (Chile, Colombia y Perú): cada país tiene sus propias credenciales de plataforma (MCC, cuentas de ads y Merchant Center), y el envío resuelve el mercado correcto según la campaña. Cada envío genera un job auditable con seguimiento paso a paso del progreso.",
        en: "Publishes campaigns to Google Ads, Meta and TikTok using the Service Account. The system runs three independent markets (Chile, Colombia and Peru): each country has its own platform credentials (MCC, ad accounts and Merchant Center), and the deployment resolves the right market from the campaign. Each deployment creates an auditable job with step-by-step progress tracking.",
        pt: "Publica campanhas no Google Ads, Meta e TikTok usando a Service Account. O sistema opera três mercados independentes (Chile, Colômbia e Peru): cada país tem suas próprias credenciais de plataforma (MCC, contas de anúncios e Merchant Center), e o envio resolve o mercado correto de acordo com a campanha. Cada envio gera um job auditável com acompanhamento passo a passo do progresso.",
      },
    },
    style: boxStyle(228, 40, 338),
  },
  {
    id: "backend",
    type: "service",
    position: { x: 62, y: 392 },
    data: {
      title: {
        es: "Captura de Datos",
        en: "Data Capture",
        pt: "Captura de Dados",
      },
      Icon: ServerStackIcon,
      description: {
        es: "Obtiene desde la base de datos las campañas pendientes de implementar y las prepara para mostrarlas en la UI con el contexto que el equipo necesita para operar. También consulta, por cada campaña, la predicción de consumo calculada previamente para anticipar si tenderá a un sobreconsumo o a un bajo consumo antes de que se publique.",
        en: "Fetches the campaigns pending implementation from the database and prepares them for the UI with the context the team needs to operate. For each campaign, it also looks up the precomputed spend prediction to anticipate whether it will tend to overspend or underspend before it is published.",
        pt: "Busca no banco de dados as campanhas pendentes de implementação e as prepara para exibição na UI com o contexto de que o time precisa para operar. Também consulta, para cada campanha, a previsão de consumo calculada previamente, para antecipar se ela tenderá a um sobreconsumo ou a um subconsumo antes de ser publicada.",
      },
    },
    style: boxStyle(228, 40, 392),
  },

  // Lane B — Cloud SQL tables (rows aligned with lane A for horizontal edges)
  {
    id: "tbl_usuarios",
    type: "service",
    position: { x: 388, y: 188 },
    data: {
      title: {
        es: "Tabla Usuarios",
        en: "Users table",
        pt: "Tabela Usuários",
      },
      Icon: TableCellsIcon,
      description: {
        es: "Almacena las cuentas del equipo, roles y permisos. La consulta el SSO / IAP para autorizar el acceso.",
        en: "Stores team accounts, roles and permissions. SSO / IAP queries it to authorize access.",
        pt: "Armazena as contas do time, papéis e permissões. É consultada pelo SSO / IAP para autorizar o acesso.",
      },
    },
    style: boxStyle(200, 40, 188),
  },
  {
    id: "tbl_actividades",
    type: "service",
    position: { x: 388, y: 238 },
    data: {
      title: {
        es: "Tabla Actividades",
        en: "Activities table",
        pt: "Tabela Atividades",
      },
      Icon: TableCellsIcon,
      description: {
        es: "Registro de las acciones realizadas en la plataforma. Alimentada por los Logs de Actividades de la UI.",
        en: "Record of the actions taken on the platform. Fed by the UI's Activity Logs.",
        pt: "Registro das ações realizadas na plataforma. Alimentada pelos Logs de Atividades da UI.",
      },
    },
    style: boxStyle(200, 40, 238),
  },
  {
    id: "tbl_alertas",
    type: "service",
    position: { x: 388, y: 288 },
    data: {
      title: {
        es: "Tabla Alertas",
        en: "Alerts table",
        pt: "Tabela Alertas",
      },
      Icon: TableCellsIcon,
      description: {
        es: "Estado y configuración de las alertas. La escribe y lee la Lógica de Alertas de la UI.",
        en: "Alert state and configuration. Written and read by the UI's Alert Logic.",
        pt: "Estado e configuração dos alertas. É escrita e lida pela Lógica de Alertas da UI.",
      },
    },
    style: boxStyle(200, 40, 288),
  },
  {
    id: "tbl_camp_oss",
    type: "service",
    position: { x: 388, y: 338 },
    data: {
      title: {
        es: "Tabla campañas OSS",
        en: "OSS campaigns table",
        pt: "Tabela campanhas OSS",
      },
      Icon: TableCellsIcon,
      description: {
        es: "Datos de campañas extraídos desde OSS por las Cloud Functions.",
        en: "Campaign data extracted from OSS by the Cloud Functions.",
        pt: "Dados de campanhas extraídos do OSS pelas Cloud Functions.",
      },
    },
    style: boxStyle(200, 40, 338),
  },
  {
    id: "tbl_camp_plat",
    type: "service",
    position: { x: 388, y: 392 },
    data: {
      title: {
        es: "Tabla campañas plataformas",
        en: "Platform campaigns table",
        pt: "Tabela campanhas plataformas",
      },
      Icon: TableCellsIcon,
      description: {
        es: "Métricas de performance por plataforma (Google Ads, Meta, TikTok) consolidadas para la UI.",
        en: "Performance metrics per platform (Google Ads, Meta, TikTok), consolidated for the UI.",
        pt: "Métricas de performance por plataforma (Google Ads, Meta, TikTok) consolidadas para a UI.",
      },
    },
    style: boxStyle(200, 40, 392),
  },

  // Top — Cloud Scheduler (triggers the functions)
  {
    id: "cloud_scheduler",
    type: "service",
    // Centered over the Cloud Functions group (x 700 + w 236 / 2 = 818) so the
    // trigger edge drops straight down: scheduler center-x = 726 + w 184 / 2.
    position: { x: 726, y: 74 },
    data: {
      title: same("Cloud Scheduler"),
      logo: "/logos/cloud-scheduler.svg",
      description: {
        es: "Cron administrado que dispara periódicamente todas las Cloud Functions de extracción: OSS, las tres de performance (Google Ads, Meta, TikTok) y la de documentos.",
        en: "Managed cron that periodically triggers all the extraction Cloud Functions: OSS, the three performance ones (Google Ads, Meta, TikTok) and the documents one.",
        pt: "Cron gerenciado que dispara periodicamente todas as Cloud Functions de extração: OSS, as três de performance (Google Ads, Meta, TikTok) e a de documentos.",
      },
      rationaleTitle: {
        es: "¿Por qué Cloud Scheduler?",
        en: "Why Cloud Scheduler?",
        pt: "Por que Cloud Scheduler?",
      },
      rationale: {
        es: "Preferimos un cron administrado a uno en una VM siempre encendida: no hay servidor que mantener y se integra de forma nativa con las Cloud Functions. Maneja reintentos y zonas horarias sin código adicional.",
        en: "We prefer a managed cron over one on an always-on VM: there is no server to maintain and it integrates natively with Cloud Functions. It handles retries and time zones with no extra code.",
        pt: "Preferimos um cron gerenciado a um em uma VM sempre ligada: não há servidor para manter e ele se integra de forma nativa às Cloud Functions. Lida com novas tentativas e fusos horários sem código adicional.",
      },
    },
    style: boxStyle(184, 50, 74),
  },

  // Lane C — Cloud Functions (ordered so each has a clean exit)
  {
    id: "fn_oss",
    type: "service",
    position: { x: 716, y: 198 },
    data: {
      title: {
        es: "Extracción OSS Data",
        en: "OSS Data Extraction",
        pt: "Extração OSS Data",
      },
      logo: "/logos/cloud-functions.svg",
      description: {
        es: "Consume la OSS API y vuelca las campañas en la Tabla campañas OSS. La ingesta corre por mercado: Chile, Colombia y Perú se procesan de forma independiente, con datos y credenciales separados por país.",
        en: "Consumes the OSS API and loads the campaigns into the OSS campaigns table. Ingestion runs per market: Chile, Colombia and Peru are processed independently, with data and credentials separated by country.",
        pt: "Consome a OSS API e carrega as campanhas na Tabela campanhas OSS. A ingestão roda por mercado: Chile, Colômbia e Peru são processados de forma independente, com dados e credenciais separados por país.",
      },
      rationaleTitle: FUNCTIONS_RATIONALE_TITLE,
      rationale: FUNCTIONS_RATIONALE,
    },
    style: boxStyle(204, 44, 198),
  },
  {
    id: "fn_docs",
    type: "service",
    position: { x: 716, y: 256 },
    data: {
      title: {
        es: "Extracción de Documentos",
        en: "Document Extraction",
        pt: "Extração de Documentos",
      },
      logo: "/logos/cloud-functions.svg",
      description: {
        es: "Procesa documentos y los persiste en Google Cloud Storage.",
        en: "Processes documents and stores them in Google Cloud Storage.",
        pt: "Processa documentos e os persiste no Google Cloud Storage.",
      },
      rationaleTitle: FUNCTIONS_RATIONALE_TITLE,
      rationale: FUNCTIONS_RATIONALE,
    },
    style: boxStyle(204, 46, 256),
  },
  {
    id: "fn_perf",
    type: "service",
    position: { x: 716, y: 326 },
    data: {
      title: {
        es: "Extracción de datos de performance de campañas",
        en: "Campaign performance data extraction",
        pt: "Extração de dados de performance de campanhas",
      },
      logo: "/logos/cloud-functions.svg",
      description: {
        es: "Obtiene métricas de performance desde las plataformas de publicidad y las consolida en la Tabla campañas plataformas. Aunque acá se representa como una sola caja, en la implementación son tres Cloud Functions independientes (una por plataforma): cada una expone un endpoint HTTP, la dispara Cloud Scheduler y escribe en el dataset de performance.",
        en: "Fetches performance metrics from the advertising platforms and consolidates them into the Platform campaigns table. Although it is drawn here as a single box, the implementation has three independent Cloud Functions (one per platform): each exposes an HTTP endpoint, is triggered by Cloud Scheduler and writes to the performance dataset.",
        pt: "Obtém métricas de performance das plataformas de publicidade e as consolida na Tabela campanhas plataformas. Embora aqui apareça como uma única caixa, na implementação são três Cloud Functions independentes (uma por plataforma): cada uma expõe um endpoint HTTP, é disparada pelo Cloud Scheduler e escreve no dataset de performance.",
      },
      itemsTitle: {
        es: "Las tres Cloud Functions",
        en: "The three Cloud Functions",
        pt: "As três Cloud Functions",
      },
      items: [
        {
          name: "gads-ingest",
          description: {
            es: "Extrae métricas de Google Ads (inversión, impresiones, clics, conversiones) por campaña.",
            en: "Extracts Google Ads metrics (spend, impressions, clicks, conversions) per campaign.",
            pt: "Extrai métricas do Google Ads (investimento, impressões, cliques, conversões) por campanha.",
          },
        },
        {
          name: "meta-ingest",
          description: {
            es: "Extrae la performance de Meta (Facebook e Instagram Ads) desde la Marketing API.",
            en: "Extracts Meta performance (Facebook and Instagram Ads) from the Marketing API.",
            pt: "Extrai a performance da Meta (Facebook e Instagram Ads) pela Marketing API.",
          },
        },
        {
          name: "tiktok-ingest",
          description: {
            es: "Extrae la performance de TikTok Ads desde la Marketing API de TikTok.",
            en: "Extracts TikTok Ads performance from the TikTok Marketing API.",
            pt: "Extrai a performance do TikTok Ads pela Marketing API do TikTok.",
          },
        },
      ],
      rationaleTitle: FUNCTIONS_RATIONALE_TITLE,
      rationale: FUNCTIONS_RATIONALE,
    },
    style: boxStyle(204, 56, 326),
  },

  // Lane D — external sources / sinks
  {
    id: "oss_api",
    type: "service",
    position: { x: 1000, y: 206 },
    data: {
      title: same("OSS API"),
      Icon: CloudIcon,
      description: {
        es: "API externa de OSS desde donde se extraen los datos de campañas.",
        en: "External OSS API that campaign data is extracted from.",
        pt: "API externa do OSS de onde são extraídos os dados de campanhas.",
      },
    },
    style: boxStyle(130, 50, 206),
  },
  {
    id: "gcs",
    type: "storage",
    position: { x: 996, y: 262 },
    data: {
      title: same("Google Cloud Storage"),
      logo: "/logos/cloud-storage.svg",
      description: {
        es: "Bucket de objetos donde se almacenan los documentos extraídos.",
        en: "Object bucket where the extracted documents are stored.",
        pt: "Bucket de objetos onde são armazenados os documentos extraídos.",
      },
      rationaleTitle: {
        es: "¿Por qué Cloud Storage?",
        en: "Why Cloud Storage?",
        pt: "Por que Cloud Storage?",
      },
      rationale: {
        es: "Para archivos y documentos lo elegimos antes que guardarlos en la base: es más barato por GB, escala sin límite y sirve los objetos directamente. Evita inflar Cloud SQL con blobs binarios.",
        en: "For files and documents we chose it over storing them in the database: it is cheaper per GB, scales without limits and serves objects directly. It keeps Cloud SQL from filling up with binary blobs.",
        pt: "Para arquivos e documentos, escolhemos ele em vez de guardá-los no banco: é mais barato por GB, escala sem limite e serve os objetos diretamente. Evita inflar o Cloud SQL com blobs binários.",
      },
    },
    style: boxStyle(156, 50, 262),
  },

  // Lower band — shared services
  {
    id: "secret_manager",
    type: "service",
    position: { x: 415, y: 494 },
    data: {
      title: same("Secret Manager"),
      subtitle: same("dev tokens, secrets"),
      logo: "/logos/secret-manager.svg",
      description: {
        es: "Custodia tokens y credenciales, incluidas las de cada mercado (MCC, cuentas de ads y Merchant Center de Chile, Colombia y Perú). Solo accesible vía la Service Account.",
        en: "Holds tokens and credentials, including each market's (MCC, ad accounts and Merchant Center for Chile, Colombia and Peru). Only accessible through the Service Account.",
        pt: "Guarda tokens e credenciais, incluindo as de cada mercado (MCC, contas de anúncios e Merchant Center do Chile, Colômbia e Peru). Acessível apenas via Service Account.",
      },
      rationaleTitle: {
        es: "¿Por qué Secret Manager?",
        en: "Why Secret Manager?",
        pt: "Por que Secret Manager?",
      },
      rationale: {
        es: "Centralizamos tokens y credenciales acá en lugar de variables de entorno o archivos en el repo. Ofrece versionado, control de acceso por IAM y auditoría de cada lectura del secreto.",
        en: "We centralize tokens and credentials here instead of in environment variables or files in the repo. It provides versioning, IAM access control and an audit trail of every secret read.",
        pt: "Centralizamos tokens e credenciais aqui em vez de variáveis de ambiente ou arquivos no repositório. Oferece versionamento, controle de acesso por IAM e auditoria de cada leitura do segredo.",
      },
    },
    style: boxStyle(158, 64, 494),
  },
  {
    id: "service_account",
    type: "service",
    position: { x: 625, y: 498 },
    data: {
      title: same("Service Account"),
      logo: "/logos/iam.svg",
      description: {
        es: "Identidad de servicio que conecta la UI en GKE (vía Workload Identity), las Cloud Functions y Secret Manager con permisos acotados.",
        en: "Service identity that connects the UI on GKE (via Workload Identity), the Cloud Functions and Secret Manager with scoped permissions.",
        pt: "Identidade de serviço que conecta a UI no GKE (via Workload Identity), as Cloud Functions e o Secret Manager com permissões restritas.",
      },
      rationaleTitle: {
        es: "¿Por qué IAM / Service Accounts?",
        en: "Why IAM / Service Accounts?",
        pt: "Por que IAM / Service Accounts?",
      },
      rationale: {
        es: "Cada componente usa una Service Account con permisos mínimos en vez de credenciales compartidas. En GKE los pods se vinculan a la Service Account de GCP mediante Workload Identity; IAM permite acotar exactamente qué puede hacer cada servicio y rotar credenciales sin tocar el código.",
        en: "Each component uses a Service Account with least-privilege permissions instead of shared credentials. On GKE, pods are bound to the GCP Service Account through Workload Identity; IAM lets us scope exactly what each service can do and rotate credentials without touching the code.",
        pt: "Cada componente usa uma Service Account com permissões mínimas em vez de credenciais compartilhadas. No GKE, os pods são vinculados à Service Account do GCP via Workload Identity; o IAM permite restringir exatamente o que cada serviço pode fazer e rotacionar credenciais sem mexer no código.",
      },
    },
    style: boxStyle(168, 58, 498),
  },

  // Outputs
  {
    id: "ext_msg",
    type: "brands",
    position: { x: 28, y: 474 },
    data: {
      title: {
        es: "Notificaciones",
        en: "Notifications",
        pt: "Notificações",
      },
      singleRow: true,
      iconsOnly: true,
      brands: [
        { name: "Teams", logo: "/logos/teams.svg" },
        { name: "Gmail", logo: "/logos/gmail.svg" },
      ],
      description: {
        es: "Canales de salida de las alertas: mensajes a Microsoft Teams y correos por Gmail.",
        en: "Output channels for alerts: Microsoft Teams messages and Gmail emails.",
        pt: "Canais de saída dos alertas: mensagens no Microsoft Teams e e-mails pelo Gmail.",
      },
    },
    style: boxStyle(120, 64, 474),
  },
  {
    id: "ext_ads",
    type: "brands",
    position: { x: 488, y: 588 },
    data: {
      title: {
        es: "Plataformas de publicidad",
        en: "Advertising platforms",
        pt: "Plataformas de publicidade",
      },
      singleRow: true,
      iconsOnly: true,
      brands: [
        { name: "Google Ads", logo: "/logos/google-ads.svg" },
        { name: "Meta", logo: "/logos/meta.svg" },
        { name: "TikTok", logo: "/logos/tiktok.svg" },
        { name: "DV360", logo: "/logos/dv360.svg" },
      ],
      description: {
        es: "Plataformas destino del envío de campañas y origen de los datos de performance.",
        en: "Target platforms for campaign deployment and source of the performance data.",
        pt: "Plataformas de destino do envio de campanhas e origem dos dados de performance.",
      },
      itemsTitle: {
        es: "Tipos de campaña que se pueden enviar",
        en: "Campaign types that can be deployed",
        pt: "Tipos de campanha que podem ser enviados",
      },
      items: [
        {
          name: "Google Ads",
          description: {
            es: "Performance Max, Shopping, Search, Demand Gen y Display.",
            en: "Performance Max, Shopping, Search, Demand Gen and Display.",
            pt: "Performance Max, Shopping, Search, Demand Gen e Display.",
          },
        },
        {
          name: "Meta",
          description: {
            es: "Campañas de Meta Ads (Facebook e Instagram).",
            en: "Meta Ads campaigns (Facebook and Instagram).",
            pt: "Campanhas de Meta Ads (Facebook e Instagram).",
          },
        },
        {
          name: "TikTok",
          description: {
            es: "Campañas de TikTok Ads (deploy nativo en curso).",
            en: "TikTok Ads campaigns (native deployment in progress).",
            pt: "Campanhas de TikTok Ads (deploy nativo em andamento).",
          },
        },
        {
          name: "DV360",
          description: {
            es: "Campañas de Display & Video 360 (compra programática de display y video).",
            en: "Display & Video 360 campaigns (programmatic display and video buying).",
            pt: "Campanhas de Display & Video 360 (compra programática de display e vídeo).",
          },
        },
      ],
    },
    style: boxStyle(248, 64, 588),
  },
];

const brand = "var(--brand)";
const marker = { type: MarkerType.ArrowClosed, color: brand, width: 16, height: 16 };
// Custom SVG marker (defined in <EdgeMarkerDefs/>) drawing a filled dot at the
// edge origin, so every connection starts with a circle and ends with an arrow.
// Pass just the id: React Flow wraps it into url('#id') itself.
const dotMarker = "arch-edge-dot";
const baseStyle = { stroke: brand, strokeWidth: 1.5, strokeOpacity: 0.55 };

// Hover variants: emphasized (edge touches the hovered node) and dimmed (rest).
const dimColor = "color-mix(in srgb, var(--brand) 40%, transparent)";
const markerEmph = { type: MarkerType.ArrowClosed, color: brand, width: 16, height: 16 };
const markerDim = { type: MarkerType.ArrowClosed, color: dimColor, width: 16, height: 16 };
const dotMarkerDim = "arch-edge-dot-dim";
const emphStyle = { stroke: brand, strokeWidth: 2.5, strokeOpacity: 1 };
const dimStyle = { stroke: brand, strokeWidth: 1.5, strokeOpacity: 0.32 };

// Recompute an edge's look from the hovered node: emphasize edges connected to
// it, dim the rest. With nothing hovered, edges keep their base appearance.
function decorateEdge(e: Edge, hoveredId: string | null): Edge {
  if (!hoveredId) return e;
  const active = e.source === hoveredId || e.target === hoveredId;
  const hasStartMarker = e.markerStart != null;
  const startIsDot = typeof e.markerStart === "string";

  const resolveStart = (emphasize: boolean) => {
    if (!hasStartMarker) return undefined;
    if (startIsDot) return emphasize ? dotMarker : dotMarkerDim;
    return emphasize ? markerEmph : markerDim;
  };

  if (active) {
    return {
      ...e,
      style: emphStyle,
      markerStart: resolveStart(true),
      markerEnd: markerEmph,
    };
  }
  return {
    ...e,
    style: dimStyle,
    markerStart: resolveStart(false),
    markerEnd: markerDim,
  };
}

function EdgeMarkerDefs() {
  return (
    <svg aria-hidden="true" style={{ position: "absolute", width: 0, height: 0 }}>
      <defs>
        <marker
          id="arch-edge-dot"
          markerWidth="5"
          markerHeight="5"
          refX="2.5"
          refY="2.5"
          markerUnits="userSpaceOnUse"
          orient="auto"
        >
          <circle cx="2.5" cy="2.5" r="2.5" fill={brand} fillOpacity={0.55} />
        </marker>
        <marker
          id="arch-edge-dot-dim"
          markerWidth="5"
          markerHeight="5"
          refX="2.5"
          refY="2.5"
          markerUnits="userSpaceOnUse"
          orient="auto"
        >
          <circle cx="2.5" cy="2.5" r="2.5" fill={brand} fillOpacity={0.32} />
        </marker>
      </defs>
    </svg>
  );
}

// Rounded orthogonal path for top-source → bottom-target edges forced through
// a horizontal channel (avoids smoothstep stubs on tight final segments).
function roundedTopToBottomChannelPath(
  sourceX: number,
  sourceY: number,
  targetX: number,
  targetY: number,
  channelY: number,
  radius = 18,
): string {
  if (sourceY <= channelY || channelY <= targetY) {
    return `M ${sourceX} ${sourceY} L ${targetX} ${targetY}`;
  }

  const r1 = Math.min(
    radius,
    (sourceY - channelY) / 2,
    Math.abs(sourceX - targetX) / 2,
  );
  const r2 = Math.min(
    radius,
    (channelY - targetY) / 2,
    Math.abs(sourceX - targetX) / 2,
  );

  return [
    `M ${sourceX} ${sourceY}`,
    `L ${sourceX} ${channelY + r1}`,
    `Q ${sourceX} ${channelY} ${sourceX - r1} ${channelY}`,
    `L ${targetX + r2} ${channelY}`,
    `Q ${targetX} ${channelY} ${targetX} ${channelY - r2}`,
    `L ${targetX} ${targetY}`,
  ].join(" ");
}

// Orthogonal edge whose horizontal run is forced through a given Y (data.centerY)
// so it travels along a clear band between node rows instead of behind nodes.
function ChannelEdge(props: EdgeProps) {
  const {
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    markerStart,
    markerEnd,
    style,
    data,
  } = props;
  const d = data as { centerY?: number; centerX?: number; rounded?: boolean } | undefined;

  const path =
    typeof d?.centerY === "number" &&
    d.rounded &&
    sourcePosition === Position.Top &&
    targetPosition === Position.Bottom
      ? roundedTopToBottomChannelPath(
          sourceX,
          sourceY,
          targetX,
          targetY,
          d.centerY,
        )
      : getSmoothStepPath({
          sourceX,
          sourceY,
          sourcePosition,
          targetX,
          targetY,
          targetPosition,
          borderRadius: 24,
          ...(typeof d?.centerY === "number" ? { centerY: d.centerY } : {}),
          ...(typeof d?.centerX === "number" ? { centerX: d.centerX } : {}),
        })[0];

  return (
    <BaseEdge path={path} markerStart={markerStart} markerEnd={markerEnd} style={style} />
  );
}

const edgeTypes = { channel: ChannelEdge };

// Direction encodes the visual style:
//  - "uni": one-way flow -> dashed + animated line, origin dot + end arrow.
//  - "bi":  two-way flow  -> solid (no animation) line, arrowheads on both ends.
function edge(
  id: string,
  source: string,
  sourceHandle: string,
  target: string,
  targetHandle: string,
  dir: "uni" | "bi" = "uni",
  type: "smoothstep" | "straight" = "smoothstep",
): Edge {
  const bi = dir === "bi";
  return {
    id,
    source,
    target,
    sourceHandle,
    targetHandle,
    type,
    animated: !bi,
    markerStart: bi ? marker : dotMarker,
    markerEnd: marker,
    style: baseStyle,
    ...(type === "smoothstep"
      ? { pathOptions: { borderRadius: 24 } }
      : {}),
  } as Edge;
}

const EDGES: Edge[] = [
  // Edge path: users ↓ LB ↓ Cloud Armor → SSO/IAP
  edge("e_edge_1", "usuarios", "bottom-s", "https_lb", "top-t", "uni"),
  edge("e_edge_2", "https_lb", "bottom-s", "cloud_armor", "top-t", "uni"),
  // Straight, arrow-only: short horizontal hop reads clearly as one-way into SSO/IAP.
  {
    id: "e_edge_3",
    source: "cloud_armor",
    sourceHandle: "right-s",
    target: "sso_iap",
    targetHandle: "left-t",
    type: "straight",
    animated: true,
    markerEnd: marker,
    style: baseStyle,
  } as Edge,
  // UI (lane A) <-> Cloud SQL (lane B): straight horizontal (rows share y + height)
  edge("e1", "sso_iap", "right-s", "tbl_usuarios", "left-t", "bi", "straight"),
  edge("e2", "logs_actividades", "right-s", "tbl_actividades", "left-t", "uni", "straight"),
  edge("e3", "logica_alertas", "right-s", "tbl_alertas", "left-t", "bi", "straight"),
  // Tabla campañas OSS <-> Manejo de Rutas. Routed down the inter-group corridor
  // (x ~358, separate from e6 at ~340) and into the right side of "Manejo de Rutas".
  {
    id: "e4",
    source: "tbl_camp_oss",
    sourceHandle: "left-s",
    target: "backend",
    targetHandle: "right-t",
    type: "channel",
    data: { centerX: 358 },
    markerStart: marker,
    markerEnd: marker,
    style: baseStyle,
  } as Edge,
  // UI -> outputs (lower-left). Exits left and runs down the left side so it
  // doesn't cross the "Envío de campañas" node directly below it nor merge with
  // the edges leaving that node's bottom.
  edge("e5", "logica_alertas", "left-s", "ext_msg", "left-t", "uni"),
  // Exits the right of "Envío de campañas" and drops down the clear corridor
  // between the UI and SQL groups (x ~340), then runs along the bottom into the
  // platforms' left side. Routed on the right because "Backend" now sits directly
  // below "Envío", blocking the bottom exit.
  {
    id: "e6",
    source: "envio_campanas",
    sourceHandle: "right-s-lo",
    target: "ext_ads",
    targetHandle: "left-t",
    type: "channel",
    animated: true,
    data: { centerX: 340 },
    markerStart: dotMarker,
    markerEnd: marker,
    style: baseStyle,
  } as Edge,
  // Service Account <-> Captura de Datos: bidirectional; routed through the gap
  // above Teams/Gmail (centerY between backend bottom and ext_msg top).
  {
    id: "e16",
    source: "service_account",
    sourceHandle: "top-s",
    target: "backend",
    targetHandle: "bottom-t",
    type: "channel",
    data: { centerY: 450, rounded: true },
    markerStart: marker,
    markerEnd: marker,
    style: baseStyle,
  } as Edge,
  edge("e8", "service_account", "left-s", "secret_manager", "right-t", "bi", "straight"),
  // Leaves the top-right of Service Account so its origin dot doesn't sit on the
  // same point where e7's arrow enters the top-center. Enters fn_oss on the lower
  // half of its left side, separate from e11 which leaves the upper half.
  edge("e9", "service_account", "top-s-r", "fn_oss", "left-t-lo", "bi"),
  // Cloud Functions (lane C) -> tables (lane B), leftward. Leaves the upper half
  // of fn_oss's left side so its origin dot doesn't stack with e9's arrow.
  edge("e11", "fn_oss", "left-s-hi", "tbl_camp_oss", "right-t", "uni"),
  edge("e12", "fn_perf", "left-s", "tbl_camp_plat", "right-t", "uni"),
  // Cloud Functions -> sources / sinks (lane D), rightward
  edge("e10", "fn_oss", "right-s", "oss_api", "left-t", "uni"),
  edge("e14", "fn_docs", "right-s", "gcs", "left-t", "bi"),
  // Ad platforms -> Cloud Functions performance: the extraction pulls metrics
  // from the platforms, so the flow points into the function. Routed around the
  // right (empty space between the functions and GCS) so it doesn't cross Service
  // Account, which sits directly above the platforms' top edge.
  edge("e13", "ext_ads", "right-s", "fn_perf", "right-t", "uni"),
  // Scheduler triggers every extraction function. Drawn as a single edge into the
  // Cloud Functions group box (it fires the whole group periodically), avoiding
  // three separate lines through the already crowded sides of the stack.
  edge("e15", "cloud_scheduler", "bottom-s", "g_fn", "top-t", "uni", "straight"),
];

// Less top padding so the diagram sits higher in the canvas on first load.
// Extra left padding so the edge lane (negative x) is not clipped on fitView.
const FIT_VIEW_OPTIONS = {
  padding: { top: 0.04, bottom: 0.14, left: 0.18, right: 0.12 },
};

// Used only to decide when vertical wheel gestures should pan vs scroll the page.
const CONTENT_BOUNDS = getNodesBounds(NODES);

function verticalPanLimits(zoom: number, height: number) {
  const k = zoom;
  return {
    maxY: -CONTENT_BOUNDS.y * k,
    minY: height - (CONTENT_BOUNDS.y + CONTENT_BOUNDS.height) * k,
  };
}

function DiagramInner() {
  const t = useTranslations("architecture");
  const [nodes, , onNodesChange] = useNodesState(NODES);
  const [edges] = useEdgesState(EDGES);
  const { setNodes, fitView, getViewport } = useReactFlow();
  const store = useStoreApi();
  const canvasRef = useRef<HTMLDivElement>(null);

  // Hovered node id: drives the highlight/dim effect on nodes and edges.
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);

  // While a popup is open (a node is selected) we freeze the canvas so the
  // popup stays put: no pan, no zoom. Page scroll is still allowed.
  const hasSelection = nodes.some((n) => n.selected);
  const isInteractionLocked = hasSelection || historyOpen;

  // Edges restyled from the hovered node. Group containers don't take part in
  // the hover effect, so hovering one clears the highlight instead of dimming all.
  const decoratedEdges = useMemo(
    () => edges.map((e) => decorateEdge(e, hoveredId)),
    [edges, hoveredId],
  );

  const handleNodeMouseEnter = useCallback(
    (_: ReactMouseEvent, node: Node) => {
      setHoveredId(node.type === "group" ? null : node.id);
    },
    [],
  );
  const handleNodeMouseLeave = useCallback(() => setHoveredId(null), []);

  // Wheel/trackpad handling. Horizontal gestures (or Shift + wheel) pan sideways.
  // Vertical gestures pan the diagram down/up while it overflows the canvas (i.e.
  // when zoomed in and there's clipped content), and only hand the scroll back to
  // the page once the top/bottom edge is reached — so the lower nodes are always
  // reachable. A native non-passive listener is required because React's onWheel
  // is passive and can't preventDefault.
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (isInteractionLocked) return;
      // Pinch-to-zoom and Ctrl/Cmd + wheel are handled by React Flow.
      if (e.ctrlKey || e.metaKey) return;

      const { panBy, width, height, transform } = store.getState();
      if (!width || !height) return;

      const horizontal = e.shiftKey ? e.deltaY : e.deltaX;
      const vertical = e.shiftKey ? 0 : e.deltaY;

      if (Math.abs(horizontal) > Math.abs(vertical)) {
        e.preventDefault();
        void panBy({ x: -horizontal, y: 0 });
        return;
      }

      const k = transform[2];
      if (CONTENT_BOUNDS.height * k <= height) return;

      const vp = getViewport();
      const { minY, maxY } = verticalPanLimits(k, height);
      if (minY >= maxY) return;
      const nextY = Math.min(maxY, Math.max(minY, vp.y - vertical));
      if (nextY === vp.y) return;
      e.preventDefault();
      void panBy({ x: 0, y: -vertical });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [isInteractionLocked, getViewport, store]);

  const handleReset = useCallback(() => {
    setHistoryOpen(false);
    setNodes((nds) => nds.map((n) => ({ ...n, selected: false })));
    void fitView({ ...FIT_VIEW_OPTIONS, duration: 400 });
  }, [setNodes, fitView]);

  const handleOpenHistory = useCallback(() => {
    setNodes((nds) => nds.map((n) => ({ ...n, selected: false })));
    setHistoryOpen(true);
  }, [setNodes]);

  const handleCloseHistory = useCallback(() => {
    setHistoryOpen(false);
  }, []);

  // Selection is fully controlled here (React Flow's built-in selection is
  // disabled via elementsSelectable) so that, while a popup is open, the first
  // click anywhere only closes it. The user must close the current popup before
  // being able to open another element's popup.
  const handleNodeClick = useCallback(
    (_: ReactMouseEvent, clickedNode: Node) => {
      setNodes((nds) => {
        const anyOpen = nds.some((n) => n.selected);
        if (anyOpen) {
          return nds.map((n) => (n.selected ? { ...n, selected: false } : n));
        }
        // Only nodes that carry a description have a popup; ignore clicks on the
        // rest (group containers, plain lane labels, etc.).
        const target = nds.find((n) => n.id === clickedNode.id);
        const interactive = Boolean(
          (target?.data as { description?: L10n } | undefined)?.description,
        );
        if (!interactive) return nds;
        return nds.map((n) => ({ ...n, selected: n.id === clickedNode.id }));
      });
    },
    [setNodes],
  );

  const handlePaneClick = useCallback(() => {
    setNodes((nds) =>
      nds.some((n) => n.selected)
        ? nds.map((n) => (n.selected ? { ...n, selected: false } : n))
        : nds,
    );
  }, [setNodes]);

  // The popup is rendered as a single overlay centered in the canvas (instead of
  // a per-node NodeToolbar anchored to the node), so it is always fully visible
  // and never clipped by the canvas edges regardless of where the node sits.
  const selectedData = nodes.find((n) => n.selected)?.data as
    | {
        title?: L10n;
        description?: L10n;
        itemsTitle?: L10n;
        items?: PopoverItem[];
        rationaleTitle?: L10n;
        rationale?: L10n;
      }
    | undefined;

  return (
    <div
      className="arch-scope"
      data-history-open={historyOpen ? "true" : undefined}
    >
      <div className="arch-diagram-content space-y-5">
        {/* Header: interaction hint (section title lives in the navbar) */}
        <div className="flex items-center justify-between gap-6">
          <p className="max-w-2xl text-sm text-foreground/50 leading-relaxed">
            {t("intro")}
          </p>
        </div>

        {/* Canvas — full-bleed to the viewport width from the centered 80% column. */}
        <div
          ref={canvasRef}
          className="relative h-[680px] w-screen max-w-[100vw] ml-[calc(50%-50vw)] overflow-hidden bg-[var(--app-background)]"
        >
        <EdgeMarkerDefs />
        <HoverContext.Provider value={hoveredId}>
          <ReactFlow
            className="arch-flow"
            nodes={nodes}
            edges={decoratedEdges}
            onNodesChange={onNodesChange}
            onNodeClick={handleNodeClick}
            onNodeMouseEnter={handleNodeMouseEnter}
            onNodeMouseLeave={handleNodeMouseLeave}
            onPaneClick={handlePaneClick}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            fitView
            fitViewOptions={FIT_VIEW_OPTIONS}
            minZoom={0.3}
            maxZoom={2}
            nodesDraggable={false}
            nodesConnectable={false}
            elementsSelectable={false}
            // Wheel is left to the page (so the section scrolls and its subtitle
            // moves up). preventScrolling={false} is required so React Flow does
            // not preventDefault plain wheel events over the canvas. Pan is done
            // by dragging; zoom via pinch / Ctrl + wheel.
            panOnScroll={false}
            zoomOnScroll={false}
            preventScrolling={false}
            panOnDrag={!isInteractionLocked}
            zoomOnPinch={!isInteractionLocked}
            zoomOnDoubleClick={!isInteractionLocked}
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
        </HoverContext.Provider>
        {/* Centered popup overlay. The wrapper ignores pointer events so a click
            outside the card falls through to the pane and closes the popup, while
            the card itself stays interactive. */}
        {selectedData?.description && (
          <div className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center p-6 -translate-y-16">
            <div className="pointer-events-auto">
              <Popover
                title={selectedData.title ?? { es: "", en: "", pt: "" }}
                description={selectedData.description}
                itemsTitle={selectedData.itemsTitle}
                items={selectedData.items}
                rationaleTitle={selectedData.rationaleTitle}
                rationale={selectedData.rationale}
              />
            </div>
          </div>
        )}
        </div>
      </div>

      {/* Fixed actions: stay visible while scrolling, aligned to the 80% column edge. */}
      <div className="fixed top-[5.5rem] right-[10vw] z-40 flex items-center gap-2">
        <button
          type="button"
          onClick={handleReset}
          aria-label={t("actions.reset")}
          title={t("actions.reset")}
          className={diagramActionBtnClass}
        >
          <ArrowPathIcon className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={handleOpenHistory}
          aria-label={t("actions.history")}
          title={t("actions.history")}
          className={diagramActionBtnClass}
        >
          <ClockIcon className="h-5 w-5" />
        </button>
      </div>

      <ArchitectureHistoryModal open={historyOpen} onClose={handleCloseHistory} />
    </div>
  );
}

export function ArchitectureDiagram() {
  return (
    <ReactFlowProvider>
      <DiagramInner />
    </ReactFlowProvider>
  );
}
