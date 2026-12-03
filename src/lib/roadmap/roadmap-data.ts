// Roadmap domain model and timeline helpers.
//
// The chart is a month-grouped, week-granular Gantt: each epic is a horizontal
// bar placed on a week grid. Week indices are 0-based and relative to the
// timeline start (TIMELINE_START). Each month is a fixed block of
// WEEKS_PER_MONTH weeks. With the current config (Ene–Ago 2027, 8 months × 4
// weeks = 32 weeks):
//   0-3   -> Ene '27 (S1-S4)
//   4-7   -> Feb '27
//   8-11  -> Mar '27
//   12-15 -> Abr '27
//   16-19 -> May '27
//   20-23 -> Jun '27
//   24-27 -> Jul '27
//   28-31 -> Ago '27

export type RoadmapStatus = "planned" | "in-progress" | "done";

export type RoadmapEpic = {
  // Unique, stable, kebab-case id. It is the handle used by `dependsOn` and as
  // a React key, so it must be unique across the whole ROADMAP_EPICS array and
  // should not change once other epics depend on it.
  id: string;
  // Bar label shown on the chart and as the dialog title.
  title: string;
  // Swimlane this epic belongs to. MUST match a `RoadmapGroup.id` from
  // ROADMAP_GROUPS (e.g. "infra" | "datos" | "app"). An epic whose group does
  // not exist there is silently dropped (it is filtered out by group in the
  // layout), so double-check the id.
  group: string;
  // Inclusive week indices relative to the timeline start (TIMELINE_START).
  // See the file header for the week -> month mapping. A single-week epic uses
  // startWeek === endWeek. The bar spans (endWeek - startWeek + 1) weeks.
  // Both must stay within [0, totalWeeks - 1]; to place a bar later than the
  // current horizon, extend TIMELINE_MONTHS rather than overflowing the index.
  startWeek: number;
  endWeek: number;
  status: RoadmapStatus;
  // Subtasks shown as a bullet list in the task detail popup. Plain strings,
  // one bullet each. UI copy in Spanish with correct accents.
  detail: string[];
  // IDs of epics that must finish before this one. Each id is rendered as a
  // dashed dependency arrow from the source's end to this epic's start. See the
  // "DEPENDENCIES" section in the ROADMAP_EPICS guide below for the rules.
  dependsOn?: string[];
  // Optional owner of the epic, rendered as a circular initial badge on the bar
  // and as a "Owner:" pill in the dialog (e.g. "Monks").
  owner?: string;
};

// Bar height (px). Shared so the server layout and the client bars agree.
export const BAR_H = 26;

export const STATUS_STYLES: Record<
  RoadmapStatus,
  { bar: string; dot: string; label: string }
> = {
  done: {
    bar: "border-emerald-300/70 bg-emerald-50/85 text-emerald-900",
    dot: "bg-emerald-500",
    label: "Completado",
  },
  "in-progress": {
    bar: "border-brand/30 bg-brand-subtle text-brand",
    dot: "bg-brand",
    label: "En curso",
  },
  planned: {
    bar: "border-foreground/15 bg-white/70 text-foreground/80",
    dot: "bg-foreground/35",
    label: "Planificado",
  },
};

export type RoadmapGroup = {
  id: string;
  name: string;
};

// Timeline starts at January 2027 (month index 0, 0-based) and spans 8 months
// (Ene–Ago 2027), the Monks version plan. Each month is split into WEEKS_PER_MONTH equal week columns
// so bars can be placed at weekly granularity while the header stays month-based.
export const TIMELINE_START = { year: 2027, month: 0 } as const;
export const TIMELINE_MONTHS = 8;
export const WEEKS_PER_MONTH = 4;

const MONTH_ABBR = [
  "Ene",
  "Feb",
  "Mar",
  "Abr",
  "May",
  "Jun",
  "Jul",
  "Ago",
  "Sep",
  "Oct",
  "Nov",
  "Dic",
];

export const ROADMAP_GROUPS: RoadmapGroup[] = [
  { id: "infra", name: "Infraestructura" },
  { id: "producto", name: "Producto" },
  { id: "multicliente", name: "Multicliente" },
];

// =============================================================================
// HOW TO EDIT THE ROADMAP (read this before changing anything below)
// =============================================================================
//
// This array is the SINGLE SOURCE OF TRUTH for the Gantt chart. Everything else
// is derived from it automatically: bars, swimlanes, the month/week axis,
// dependency arrows, hover highlighting and the detail popup. To update the
// roadmap you almost always only touch THIS array (and occasionally the
// timeline / group constants above). You do NOT need to edit any .tsx file to
// add, move or remove a task.
//
// -----------------------------------------------------------------------------
// 1. ADD A NEW TASK (epic)
// -----------------------------------------------------------------------------
// Append (or insert near its siblings) a new RoadmapEpic object. Minimum shape:
//
//   {
//     id: "mi-epica",            // unique, kebab-case, never reused
//     title: "Título visible",   // Spanish, shown on the bar
//     group: "app",              // must be a RoadmapGroup.id (see ROADMAP_GROUPS)
//     startWeek: 8,              // 0-based week index from TIMELINE_START
//     endWeek: 9,                // inclusive; === startWeek for a 1-week bar
//     status: "planned",         // "planned" | "in-progress" | "done"
//     detail: ["Subtarea 1", "Subtarea 2"], // bullets in the popup
//     // dependsOn: ["otra-epica"], // optional, see DEPENDENCIES below
//     // owner: "Monks",            // optional badge
//   }
//
// Array order only matters as a tie-breaker; vertical placement inside a group
// is computed by packLanes() from startWeek/endWeek and dependencies, so you
// don't manually choose a row. Grouping the objects by topic (as done below,
// with a leading comment per block) keeps the file readable.
//
// -----------------------------------------------------------------------------
// 2. WEEKS AND DATES (where a bar lands horizontally)
// -----------------------------------------------------------------------------
// Weeks are 0-based indices relative to TIMELINE_START, in fixed blocks of
// WEEKS_PER_MONTH (see the mapping table in the file header). Quick math:
//   weekIndex = (monthsFromStart * WEEKS_PER_MONTH) + (weekInMonth - 1)
// e.g. "S2 de agosto" with start = Jun '26 -> month offset 2, week 2 ->
//   (2 * 4) + (2 - 1) = 9. Use formatWeekLabel(index) mentally to verify.
// If a task falls AFTER the current horizon, do NOT push the index past the end:
// bump TIMELINE_MONTHS (and the header table) so the axis grows to include it.
// To shift the whole timeline, change TIMELINE_START.
//
// -----------------------------------------------------------------------------
// 3. SWIMLANES / GROUPS
// -----------------------------------------------------------------------------
// `group` must equal an existing RoadmapGroup.id in ROADMAP_GROUPS. The order of
// ROADMAP_GROUPS is the top-to-bottom order of the swimlanes. To add a new lane,
// add an entry to ROADMAP_GROUPS first, then point epics at its id. The "N
// épicas" counter in the sidebar is derived automatically.
//
// -----------------------------------------------------------------------------
// 4. DEPENDENCIES (the dashed arrows)
// -----------------------------------------------------------------------------
// `dependsOn` lists the ids of epics that must finish before this one starts.
// Each id draws one dashed arrow from the SOURCE's end (endWeek + 1) to THIS
// epic's start (startWeek). Rules and gotchas:
//
//   * Every id in dependsOn MUST exist in this array. Unknown ids are skipped
//     silently (no arrow, no error), which usually means a typo.
//   * Arrows are meant to flow forward in time. For a clean left-to-right arrow,
//     keep target.startWeek >= source.endWeek + 1. If the target starts before
//     the source ends, the curve will point backwards and look wrong.
//   * SAME-GROUP dependencies also affect vertical layout: packLanes() forces a
//     dependent epic onto a lane strictly BELOW all of its in-group
//     dependencies, so arrows within a swimlane always flow downward. Adding an
//     in-group dependency can therefore add a row to that group.
//   * CROSS-GROUP dependencies (e.g. an "app" epic depending on a "datos" epic)
//     are allowed and common; they only draw an arrow across lanes and do not
//     constrain lane packing.
//   * Avoid dependency cycles (A depends on B and B depends on A). Nothing
//     enforces acyclicity; a cycle produces nonsensical arrows/lanes.
//   * Removing or renaming an epic id means you must update every dependsOn that
//     referenced it. Search the file for the old id before deleting.
//
// The arrow geometry, hover highlighting and the "Depende de" row in the popup
// are all generated from dependsOn in roadmap-gantt.tsx / roadmap-bars.tsx — no
// manual wiring needed.
//
// -----------------------------------------------------------------------------
// 5. STATUS AND OWNER
// -----------------------------------------------------------------------------
// status drives the bar colors and the legend (see STATUS_STYLES):
//   "done"        -> green   ("Completado")
//   "in-progress" -> brand   ("En curso")
//   "planned"     -> neutral ("Planificado")
// owner (optional) shows a one-letter circular badge on the bar and an "Owner:"
// pill in the dialog. Use it for work driven by an external team (e.g.
// "Falabella").
// =============================================================================
export const ROADMAP_EPICS: RoadmapEpic[] = [
  // Plan para llevar la app a la org de Monks como producto general y
  // multicliente (ver secciones Producto y Diseño multicliente). Inicio
  // tentativo: Ene '27 S1 (week 0); todavía no hay fecha confirmada, así que
  // para correr el plan entero alcanza con desplazar todas las semanas.
  {
    id: "monks-accesos",
    title: "Accesos a las APIs",
    group: "infra",
    startWeek: 0,
    endWeek: 3,
    status: "planned",
    detail: [
      "Proyecto de GCP en la org de Monks.",
      "Developer token de Google Ads con acceso estándar.",
      "App de Meta con revisión de permisos de anuncios.",
      "App de TikTok aprobada para la Marketing API.",
      "Corre en paralelo: es espera de aprobaciones, no desarrollo.",
    ],
  },
  {
    id: "monks-dominio",
    title: "Inmersión en el dominio",
    group: "producto",
    startWeek: 0,
    endWeek: 1,
    status: "planned",
    detail: [
      "Recorrido del código actual: envío, jobs y clientes de las plataformas.",
      "Reglas de cada plataforma por formato y objetivo.",
      "Copia inicial del código en el repositorio de Monks.",
    ],
  },
  {
    id: "monks-cloud-run",
    title: "La app en Cloud Run",
    group: "infra",
    startWeek: 2,
    endWeek: 4,
    status: "planned",
    dependsOn: ["monks-dominio"],
    detail: [
      "Cloud Run, Cloud SQL, Storage, Jobs y Scheduler creados de forma automatizada.",
      "Despliegue automatizado con tests y migraciones.",
      "Login con las cuentas de Google de Monks.",
      "Un envío de prueba por tipo de campaña (Hito A).",
    ],
  },
  {
    id: "monks-limpieza",
    title: "Quitar módulos a medida",
    group: "producto",
    startWeek: 5,
    endWeek: 5,
    status: "planned",
    dependsOn: ["monks-cloud-run"],
    detail: [
      "Sacar las integraciones hechas a medida del cliente original: herramienta de planificación, códigos de tracking y fuentes de analítica.",
      "Sacar las reglas puntuales por mercado.",
      "Dejar los tests en verde sin esos módulos.",
    ],
  },
  {
    id: "monks-mercados",
    title: "Mercados y Centro de Cuentas",
    group: "producto",
    startWeek: 6,
    endWeek: 7,
    status: "planned",
    dependsOn: ["monks-limpieza"],
    detail: [
      "Mercados y monedas configurables.",
      "Cuentas, páginas, píxeles, apps y feeds solo desde el Centro de Cuentas.",
      "Credenciales por cuenta, no por mercado.",
    ],
  },
  {
    id: "monks-tracking",
    title: "Nombres y tracking por plantilla",
    group: "producto",
    startWeek: 8,
    endWeek: 8,
    status: "planned",
    dependsOn: ["monks-mercados"],
    detail: [
      "Plantilla de nombres de campaña por cliente.",
      "Plantilla de UTMs y códigos de tracking por cliente.",
    ],
  },
  {
    id: "monks-brief-diseno",
    title: "Diseño del brief",
    group: "producto",
    startWeek: 9,
    endWeek: 10,
    status: "planned",
    dependsOn: ["monks-tracking"],
    detail: [
      "Campos de Campaña, Línea y Pack creativo, validados con planners.",
      "Campos y validaciones según plataforma y formato.",
      "Plantilla de Sheets o Excel para importar.",
    ],
  },
  {
    id: "monks-brief-app",
    title: "Brief en la app",
    group: "producto",
    startWeek: 11,
    endWeek: 12,
    status: "planned",
    dependsOn: ["monks-brief-diseno"],
    detail: [
      "Formulario de brief y pantalla con la lista de briefs.",
      "Importación desde la plantilla, con errores por línea.",
    ],
  },
  {
    id: "monks-asistente",
    title: "Envío desde el brief",
    group: "producto",
    startWeek: 13,
    endWeek: 14,
    status: "planned",
    dependsOn: ["monks-brief-app"],
    detail: [
      "El asistente de envío lee el brief con campos explícitos.",
      "Probar cada tipo de envío contra las plataformas.",
    ],
  },
  {
    id: "monks-creativos",
    title: "Creativos por línea",
    group: "producto",
    startWeek: 15,
    endWeek: 16,
    status: "planned",
    dependsOn: ["monks-asistente"],
    detail: [
      "Subida de archivos a cada línea del brief.",
      "Detección de tamaño, proporción y duración.",
      "Aviso de formas faltantes según el formato.",
      "Packs reutilizables entre líneas.",
    ],
  },
  {
    id: "monks-textos",
    title: "Grilla de textos",
    group: "producto",
    startWeek: 17,
    endWeek: 17,
    status: "planned",
    dependsOn: ["monks-creativos"],
    detail: [
      "Títulos, descripciones y CTA por línea.",
      "Límites de caracteres de cada plataforma en vivo.",
      "Primer uso real del producto (Hito B).",
    ],
  },
  {
    id: "monks-panel",
    title: "Panel de clientes",
    group: "multicliente",
    startWeek: 18,
    endWeek: 19,
    status: "planned",
    dependsOn: ["monks-textos"],
    detail: [
      "Clientes, usuarios y membresías con roles.",
      "La app toma los datos del cliente elegido y valida la membresía antes de cada consulta.",
    ],
  },
  {
    id: "monks-alta",
    title: "Alta automatizada",
    group: "multicliente",
    startWeek: 20,
    endWeek: 21,
    status: "planned",
    dependsOn: ["monks-panel"],
    detail: [
      "Creación del dataset, el bucket, la cuenta de servicio, los secretos y el worker del cliente.",
      "Estados En creación, Activo y Error en el panel.",
      "Baja con la misma automatización.",
    ],
  },
  {
    id: "monks-tokens",
    title: "Tokens por OAuth",
    group: "multicliente",
    startWeek: 22,
    endWeek: 22,
    status: "planned",
    dependsOn: ["monks-alta"],
    detail: [
      "Conexión de Google Ads, Meta y TikTok desde el panel.",
      "Refresh token en un secreto del cliente.",
      "Job diario de tokens vencidos o revocados.",
    ],
  },
  {
    id: "monks-workers",
    title: "Workers por cliente",
    group: "multicliente",
    startWeek: 23,
    endWeek: 23,
    status: "planned",
    dependsOn: ["monks-tokens"],
    detail: [
      "Ingestas de métricas como Cloud Run Jobs con la SA del cliente.",
      "Orquestador que programa las ejecuciones de cada cliente.",
    ],
  },
  {
    id: "monks-costos",
    title: "Costos y versiones",
    group: "multicliente",
    startWeek: 24,
    endWeek: 25,
    status: "planned",
    dependsOn: ["monks-workers"],
    detail: [
      "Label client_id en todos los recursos y costo por cliente en el panel.",
      "Cada release actualiza los recursos y los datasets de todos los clientes.",
      "Lista para varios clientes (Hito C).",
    ],
  },
];

export type TimelineWeek = { index: number; label: string };
export type TimelineMonth = { label: string; startIndex: number; span: number };

export type Timeline = {
  weeks: TimelineWeek[];
  months: TimelineMonth[];
  totalWeeks: number;
};

// Builds the week axis plus the month groupings from the start config. Each
// month is a fixed block of WEEKS_PER_MONTH weeks; week labels reset per month
// (S1..S{WEEKS_PER_MONTH}).
export function buildTimeline(): Timeline {
  const totalWeeks = TIMELINE_MONTHS * WEEKS_PER_MONTH;
  const weeks: TimelineWeek[] = [];
  const months: TimelineMonth[] = [];

  for (let i = 0; i < totalWeeks; i++) {
    weeks.push({ index: i, label: `S${(i % WEEKS_PER_MONTH) + 1}` });
  }

  for (let m = 0; m < TIMELINE_MONTHS; m++) {
    const absoluteMonth = TIMELINE_START.month + m;
    const monthOfYear = absoluteMonth % 12;
    const year = TIMELINE_START.year + Math.floor(absoluteMonth / 12);
    months.push({
      label: `${MONTH_ABBR[monthOfYear]} '${String(year % 100).padStart(2, "0")}`,
      startIndex: m * WEEKS_PER_MONTH,
      span: WEEKS_PER_MONTH,
    });
  }

  return { weeks, months, totalWeeks };
}

// Human-readable "MMM YYYY · SN" label for a week index relative to the start.
export function formatWeekLabel(index: number): string {
  const monthsFromStart = Math.floor(index / WEEKS_PER_MONTH);
  const weekInMonth = (index % WEEKS_PER_MONTH) + 1;
  const absolute = TIMELINE_START.month + monthsFromStart;
  const year = TIMELINE_START.year + Math.floor(absolute / 12);
  const monthOfYear = ((absolute % 12) + 12) % 12;
  return `${MONTH_ABBR[monthOfYear]} ${year} · S${weekInMonth}`;
}

// Fractional week offset of a date relative to the timeline start. Used to
// position the "today" marker. Weeks are nominal (WEEKS_PER_MONTH per month),
// so a date maps to monthOffset * WEEKS_PER_MONTH. Returns null when out of range.
export function weekOffsetOf(date: Date, totalWeeks: number): number | null {
  const startAbsolute = TIMELINE_START.year * 12 + TIMELINE_START.month;
  const dateAbsolute = date.getFullYear() * 12 + date.getMonth();
  const daysInMonth = new Date(
    date.getFullYear(),
    date.getMonth() + 1,
    0,
  ).getDate();
  const monthOffset =
    dateAbsolute - startAbsolute + (date.getDate() - 1) / daysInMonth;
  const offset = monthOffset * WEEKS_PER_MONTH;

  if (offset < 0 || offset > totalWeeks) {
    return null;
  }

  return offset;
}

export type LaneLayout = {
  laneOf: Map<string, number>;
  laneCount: number;
};

// Greedy interval packing: places epics into the fewest horizontal lanes so
// non-overlapping epics share a row, mirroring the reference Gantt layout.
// Constraint: a dependent epic is always placed on a lane strictly below all of
// its in-group dependencies, so dependency arrows always flow downward.
export function packLanes(epics: RoadmapEpic[]): LaneLayout {
  const inGroup = new Set(epics.map((e) => e.id));
  // Sort by start week so an epic's in-group dependencies (which start earlier)
  // are placed first and their lanes are known when the dependent is placed.
  const ordered = [...epics].sort((a, b) => a.startWeek - b.startWeek);
  const laneEnds: number[] = [];
  const laneOf = new Map<string, number>();

  for (const epic of ordered) {
    // Force the epic below its in-group dependencies' lanes.
    let minLane = 0;
    for (const depId of epic.dependsOn ?? []) {
      if (!inGroup.has(depId)) continue;
      const depLane = laneOf.get(depId);
      if (depLane !== undefined) minLane = Math.max(minLane, depLane + 1);
    }

    let placed = false;
    for (let lane = minLane; lane < laneEnds.length; lane++) {
      if (epic.startWeek > laneEnds[lane]) {
        laneEnds[lane] = epic.endWeek;
        laneOf.set(epic.id, lane);
        placed = true;
        break;
      }
    }
    if (!placed) {
      // Grow up to minLane first; skipped lanes stay free (-Infinity) so other
      // epics can still reuse them.
      while (laneEnds.length < minLane) {
        laneEnds.push(-Infinity);
      }
      laneEnds.push(epic.endWeek);
      laneOf.set(epic.id, laneEnds.length - 1);
    }
  }

  return { laneOf, laneCount: laneEnds.length };
}
