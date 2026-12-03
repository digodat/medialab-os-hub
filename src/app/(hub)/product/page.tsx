import {
  ArrowRightIcon,
  ArrowsRightLeftIcon,
  CalendarDaysIcon,
  DocumentTextIcon,
  PhotoIcon,
} from "@heroicons/react/24/outline";
import type { ComponentType, ReactNode, SVGProps } from "react";

import { SectionAnchorLink } from "@/components/multi-client/section-anchor-link";

export const metadata = {
  title: "Producto — Media Ledger Hub",
};

type HeroIcon = ComponentType<SVGProps<SVGSVGElement>>;

const SECTIONS = [
  { id: "punto-de-partida", label: "Punto de partida", Icon: ArrowsRightLeftIcon },
  { id: "brief", label: "Brief general", Icon: DocumentTextIcon },
  { id: "creativos", label: "Creativos y textos", Icon: PhotoIcon },
  { id: "fases", label: "Fases", Icon: CalendarDaysIcon },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

type Decision = "keep" | "generalize" | "replace" | "later";

const DECISION_STYLES: Record<Decision, { label: string; className: string }> = {
  keep: { label: "Se mantiene", className: "bg-emerald-50 text-emerald-700" },
  generalize: { label: "Se generaliza", className: "bg-brand-subtle text-brand" },
  replace: { label: "Se reemplaza", className: "bg-amber-50 text-amber-700" },
  later: { label: "Más adelante", className: "bg-foreground/5 text-foreground/55" },
};

const MODULES: { name: string; today: string; next: string; decision: Decision }[] = [
  {
    name: "Brief",
    today: "Lo envía la herramienta de planificación del cliente.",
    next: "Brief propio dentro de la app.",
    decision: "replace",
  },
  {
    name: "Creativos",
    today: "Llegan armados desde esa herramienta, agrupados por estrategia.",
    next: "Se suben en la app, atados a cada línea del brief.",
    decision: "replace",
  },
  {
    name: "Textos de los anuncios",
    today: "Vienen dentro de esos paquetes.",
    next: "Grilla por línea, importable desde una planilla.",
    decision: "replace",
  },
  {
    name: "Códigos de tracking",
    today: "Convención y planillas propias del cliente.",
    next: "Plantilla de nombres y UTMs configurable por cliente.",
    decision: "replace",
  },
  {
    name: "Asistente de envío",
    today: "Lee los datos y las nomenclaturas de esa herramienta.",
    next: "Lee el brief propio, con campos explícitos.",
    decision: "generalize",
  },
  {
    name: "Centro de Cuentas",
    today: "Cuentas, páginas y píxeles de los mercados actuales.",
    next: "Única fuente de cuentas, páginas, píxeles, apps y feeds.",
    decision: "generalize",
  },
  {
    name: "Mercados y monedas",
    today: "Los tres mercados de la operación actual.",
    next: "Configurables por cliente.",
    decision: "generalize",
  },
  {
    name: "Optimización de presupuestos",
    today: "Compara lo ejecutado contra el plan de la herramienta.",
    next: "Compara contra el brief propio.",
    decision: "generalize",
  },
  {
    name: "Envío a Google Ads, Meta, TikTok y DV360",
    today: "Nueve tipos de campaña y actualizaciones de Always On.",
    next: "Sin cambios.",
    decision: "keep",
  },
  {
    name: "Jobs, reintentos y deshacer",
    today: "Cada envío se sigue paso a paso.",
    next: "Sin cambios.",
    decision: "keep",
  },
  {
    name: "Performance y alertas de actividad",
    today: "Métricas diarias de cada plataforma.",
    next: "Sin cambios.",
    decision: "keep",
  },
  {
    name: "Merchant Center",
    today: "Feeds y etiquetas para Shopping y PMax.",
    next: "Con los feeds de cada cliente.",
    decision: "keep",
  },
  {
    name: "Ritmo de gasto y predicciones",
    today: "Usan fuentes de datos propias del cliente.",
    next: "Se rehacen sobre las métricas de las plataformas.",
    decision: "later",
  },
];

const BRIEF_FLOW = [
  { title: "Formulario o plantilla", description: "Se carga en la app o se importa desde Sheets o Excel." },
  { title: "Validación", description: "Cada línea se valida contra las reglas de su plataforma y formato." },
  { title: "Brief", description: "Campañas y líneas con todos los datos del envío." },
  { title: "Asistente de envío", description: "Arma la campaña sin volver a preguntar lo que ya está en el brief." },
];

const BRIEF_MODEL = [
  {
    title: "Campaña",
    fields: ["Cliente y marca", "Mercado y moneda", "Fechas de inicio y fin", "Tipo: vuelo o Always On"],
  },
  {
    title: "Línea",
    fields: [
      "Plataforma, formato y objetivo",
      "Presupuesto y fechas",
      "Segmentación",
      "Productos: SKUs, catálogo o feed",
      "URL de destino y cuenta",
    ],
  },
  {
    title: "Pack creativo",
    fields: ["Archivos con su forma y tamaño", "Títulos, descripciones y CTA"],
  },
];

const BRIEF_RULES = [
  {
    title: "Nada escondido en un nombre",
    description:
      "Mercado, plataforma, cuenta y códigos son campos. El nombre de la campaña se genera con una plantilla del cliente.",
  },
  {
    title: "Campos según el formato",
    description:
      "Una línea de Shopping pide feed y productos; una de Meta Tráfico pide página y URL. Solo se muestra lo que corresponde.",
  },
  {
    title: "Tracking por plantilla",
    description: "Cada cliente define una vez su convención de nombres y UTMs.",
  },
  {
    title: "Validar al cargar",
    description: "Un brief incompleto muestra el error en la línea antes de llegar al envío.",
  },
];

const CREATIVE_OPTIONS = [
  {
    title: "Creativos por línea",
    stage: "Primera versión",
    description: "Se arrastran los archivos a cada línea del brief.",
    points: [
      "Detecta tamaño, proporción y duración.",
      "Avisa si falta una forma que el formato exige.",
      "Se guardan en el bucket del cliente.",
      "Un pack se puede reusar en varias líneas.",
    ],
  },
  {
    title: "Grilla de textos",
    stage: "Primera versión",
    description: "Títulos, descripciones y CTA en una tabla editable por línea.",
    points: [
      "Límites de caracteres de cada plataforma en vivo.",
      "Se pegan desde una planilla o se importan con el brief.",
      "Se copian entre líneas parecidas.",
    ],
  },
  {
    title: "Textos sugeridos con IA",
    stage: "Opcional",
    description: "Propone variantes a partir del producto, la landing y el tono de la marca.",
    points: ["Respeta los límites de cada formato.", "Nada se envía sin aprobación de una persona."],
  },
  {
    title: "Carpeta de Drive por línea",
    stage: "Más adelante",
    description: "Para equipos que ya trabajan con el estudio en Drive.",
    points: ["La app lee una carpeta compartida y arma los packs."],
  },
];

const PHASES = [
  {
    name: "Preparación",
    scope: "Conocimiento del dominio y accesos a las APIs de las plataformas.",
    weeks: "1–1,5",
  },
  {
    name: "La app corre en Monks",
    scope: "Cloud Run, Cloud SQL, login de Google, despliegue automatizado y un envío de prueba por tipo.",
    weeks: "1,5–2,5",
    milestone: "A",
  },
  {
    name: "Núcleo general",
    scope: "Mercados configurables, Centro de Cuentas como única fuente, nombres y tracking por plantilla.",
    weeks: "2,5–3,5",
  },
  {
    name: "Brief general",
    scope: "Modelo del brief, formulario, importación de plantilla y asistente de envío sobre el brief.",
    weeks: "3,5–5",
  },
  {
    name: "Creativos y textos",
    scope: "Carga de creativos por línea y grilla de textos.",
    weeks: "1,5–2,5",
    milestone: "B",
  },
  {
    name: "Multicliente",
    scope:
      "Panel de clientes y membresías, alta automatizada, tokens por OAuth, workers por cliente, costo por cliente y releases a todos los clientes.",
    weeks: "6–8",
    milestone: "C",
  },
];

const MILESTONES = [
  { id: "A", title: "La app corre en Monks", weeks: "3–5 semanas" },
  { id: "B", title: "Primer uso real", weeks: "12–18 semanas" },
  { id: "C", title: "Lista para varios clientes", weeks: "19–28 semanas" },
];

function SectionBlock({
  id,
  Icon,
  title,
  intro,
  children,
}: {
  id: SectionId;
  Icon: HeroIcon;
  title: string;
  intro?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 space-y-5">
      <div className="space-y-2">
        <div className="flex items-center gap-2.5">
          <Icon className="h-5 w-5 text-brand" />
          <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
            {title}
          </h2>
        </div>
        {intro ? (
          <p className="max-w-3xl text-base leading-relaxed text-foreground/65">{intro}</p>
        ) : null}
      </div>
      {children}
    </section>
  );
}

const CARD = "rounded-xl border border-foreground/10 bg-white/50 px-5 py-4 backdrop-blur-sm";

export default function ProductPage() {
  return (
    <div className="space-y-20 py-16">
      <div className="space-y-6">
        <p className="max-w-3xl text-base leading-relaxed text-foreground/65">
          La versión de Media Ledger para Monks parte del código actual y evoluciona por separado de
          la versión de Falabella. Está pensada para cualquier cliente: no depende de una
          herramienta de planificación externa ni de convenciones propias de un cliente.
        </p>
        <nav aria-label="Contenido de la sección" className="flex flex-wrap gap-2">
          {SECTIONS.map(({ id, label, Icon }) => (
            <SectionAnchorLink
              key={id}
              targetId={id}
              className="inline-flex items-center gap-1.5 rounded-full border border-foreground/10 bg-white/50 px-3.5 py-1.5 text-sm font-semibold text-foreground/60 backdrop-blur-sm transition-colors hover:border-brand/40 hover:text-brand"
            >
              <Icon className="h-4 w-4" />
              {label}
            </SectionAnchorLink>
          ))}
        </nav>
      </div>

      <SectionBlock
        id="punto-de-partida"
        Icon={ArrowsRightLeftIcon}
        title="Punto de partida"
        intro="Qué pasa con cada módulo de la app. El envío a las plataformas, los jobs y la performance se mantienen; lo que hay que construir es la entrada: brief, creativos y textos."
      >
        <div className="overflow-hidden rounded-2xl border border-foreground/10 bg-white/50 backdrop-blur-sm">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-foreground/10 text-xs uppercase tracking-wide text-foreground/45">
                <th className="w-1/4 px-5 py-3 font-bold">Módulo</th>
                <th className="px-5 py-3 font-bold">Hoy</th>
                <th className="px-5 py-3 font-bold">Versión Monks</th>
                <th className="w-36 px-5 py-3 font-bold">Decisión</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-foreground/10">
              {MODULES.map((row) => {
                const decision = DECISION_STYLES[row.decision];
                return (
                  <tr key={row.name}>
                    <td className="px-5 py-3.5 align-top font-semibold text-foreground">{row.name}</td>
                    <td className="px-5 py-3.5 align-top leading-relaxed text-foreground/60">{row.today}</td>
                    <td className="px-5 py-3.5 align-top leading-relaxed text-foreground/60">{row.next}</td>
                    <td className="px-5 py-3.5 align-top">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${decision.className}`}
                      >
                        {decision.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </SectionBlock>

      <SectionBlock
        id="brief"
        Icon={DocumentTextIcon}
        title="Brief general"
        intro="Sin una herramienta de planificación externa, el brief vive dentro de la app. Lo puede llenar cualquier equipo de medios y trae todo lo que el envío necesita."
      >
        <div className="flex items-stretch gap-3">
          {BRIEF_FLOW.map((step, index) => (
            <div key={step.title} className="flex flex-1 items-center gap-3">
              <div className={`${CARD} h-full flex-1`}>
                <p className="text-sm font-semibold tracking-tight text-foreground">{step.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-foreground/55">{step.description}</p>
              </div>
              {index < BRIEF_FLOW.length - 1 ? (
                <ArrowRightIcon className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
              ) : null}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-4">
          {BRIEF_MODEL.map((level) => (
            <div key={level.title} className={CARD}>
              <p className="text-xs font-bold uppercase tracking-wide text-brand">{level.title}</p>
              <ul className="mt-2 space-y-1 text-sm leading-relaxed text-foreground/60">
                {level.fields.map((field) => (
                  <li key={field}>{field}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-4 gap-4">
          {BRIEF_RULES.map((rule) => (
            <div key={rule.title} className={CARD}>
              <p className="text-sm font-semibold tracking-tight text-foreground">{rule.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-foreground/55">{rule.description}</p>
            </div>
          ))}
        </div>
      </SectionBlock>

      <SectionBlock
        id="creativos"
        Icon={PhotoIcon}
        title="Creativos y textos"
        intro="Cargarlos tiene que ser fácil y, sobre todo, tiene que ser difícil cargarlos mal."
      >
        <div className="grid grid-cols-4 gap-4">
          {CREATIVE_OPTIONS.map((option) => (
            <div key={option.title} className={`${CARD} space-y-2`}>
              <span className="inline-flex rounded-full bg-brand-subtle px-2.5 py-0.5 text-xs font-semibold text-brand">
                {option.stage}
              </span>
              <p className="text-sm font-semibold tracking-tight text-foreground">{option.title}</p>
              <p className="text-sm leading-relaxed text-foreground/55">{option.description}</p>
              <ul className="list-disc space-y-1 pl-4 text-sm leading-relaxed text-foreground/55">
                {option.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </SectionBlock>

      <SectionBlock
        id="fases"
        Icon={CalendarDaysIcon}
        title="Fases"
        intro="Las fases van en serie porque cada una necesita la anterior. Las duraciones son estimadas e incluyen un 20% de margen en los hitos; los accesos a las APIs de las plataformas se piden al inicio y corren en paralelo."
      >
        <div className="grid grid-cols-3 gap-4">
          {MILESTONES.map((milestone) => (
            <div key={milestone.id} className={CARD}>
              <p className="text-xs font-bold uppercase tracking-wide text-brand">Hito {milestone.id}</p>
              <p className="mt-1 text-sm font-semibold tracking-tight text-foreground">{milestone.title}</p>
              <p className="mt-1 font-heading text-2xl font-semibold tabular-nums text-foreground">
                {milestone.weeks}
              </p>
            </div>
          ))}
        </div>

        <div className="overflow-hidden rounded-2xl border border-foreground/10 bg-white/50 backdrop-blur-sm">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-foreground/10 text-xs uppercase tracking-wide text-foreground/45">
                <th className="w-1/4 px-5 py-3 font-bold">Fase</th>
                <th className="px-5 py-3 font-bold">Qué incluye</th>
                <th className="w-32 px-5 py-3 text-right font-bold">Semanas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-foreground/10">
              {PHASES.map((phase) => (
                <tr key={phase.name}>
                  <td className="px-5 py-3.5 align-top font-semibold text-foreground">
                    {phase.name}
                    {phase.milestone ? (
                      <span className="ml-2 inline-flex rounded-full bg-brand-subtle px-2 py-0.5 text-xs font-semibold text-brand">
                        Hito {phase.milestone}
                      </span>
                    ) : null}
                  </td>
                  <td className="px-5 py-3.5 align-top leading-relaxed text-foreground/60">{phase.scope}</td>
                  <td className="px-5 py-3.5 text-right align-top tabular-nums text-foreground/75">
                    {phase.weeks}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionBlock>
    </div>
  );
}
