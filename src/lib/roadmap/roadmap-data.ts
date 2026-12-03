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

import type { L10n, Locale } from "@/i18n/config";

export type RoadmapStatus = "planned" | "in-progress" | "done";

export type RoadmapEpic = {
  // Unique, stable, kebab-case id. It is the handle used by `dependsOn` and as
  // a React key, so it must be unique across the whole ROADMAP_EPICS array and
  // should not change once other epics depend on it.
  id: string;
  // Bar label shown on the chart and as the dialog title, per locale.
  title: L10n;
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
  // Subtasks shown as a bullet list in the task detail popup, per locale. Plain
  // strings, one bullet each; every locale should have the same bullets.
  detail: L10n<string[]>;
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
  { bar: string; dot: string; label: L10n }
> = {
  done: {
    bar: "border-emerald-300/70 bg-emerald-50/85 text-emerald-900",
    dot: "bg-emerald-500",
    label: { es: "Completado", en: "Done", pt: "Concluído" },
  },
  "in-progress": {
    bar: "border-brand/30 bg-brand-subtle text-brand",
    dot: "bg-brand",
    label: { es: "En curso", en: "In progress", pt: "Em andamento" },
  },
  planned: {
    bar: "border-foreground/15 bg-white/70 text-foreground/80",
    dot: "bg-foreground/35",
    label: { es: "Planificado", en: "Planned", pt: "Planejado" },
  },
};

export type RoadmapGroup = {
  id: string;
  name: L10n;
};

// Timeline starts at January 2027 (month index 0, 0-based) and spans 8 months
// (Ene–Ago 2027), the Monks version plan. Each month is split into WEEKS_PER_MONTH equal week columns
// so bars can be placed at weekly granularity while the header stays month-based.
export const TIMELINE_START = { year: 2027, month: 0 } as const;
export const TIMELINE_MONTHS = 8;
export const WEEKS_PER_MONTH = 4;

const MONTH_ABBR: L10n<string[]> = {
  es: ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  pt: ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"],
};

// Prefix for week labels (S1..S4 in Spanish and Portuguese, W1..W4 in English).
const WEEK_PREFIX: L10n = { es: "S", en: "W", pt: "S" };

export const ROADMAP_GROUPS: RoadmapGroup[] = [
  { id: "infra", name: { es: "Infraestructura", en: "Infrastructure", pt: "Infraestrutura" } },
  { id: "producto", name: { es: "Producto", en: "Product", pt: "Produto" } },
  { id: "multicliente", name: { es: "Multicliente", en: "Multi-client", pt: "Multicliente" } },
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
//     title: { es: "Título", en: "Title", pt: "Título" }, // shown on the bar
//     group: "app",              // must be a RoadmapGroup.id (see ROADMAP_GROUPS)
//     startWeek: 8,              // 0-based week index from TIMELINE_START
//     endWeek: 9,                // inclusive; === startWeek for a 1-week bar
//     status: "planned",         // "planned" | "in-progress" | "done"
//     detail: { es: [...], en: [...], pt: [...] }, // bullets in the popup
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
  // Plan to move the app into the Monks org as a general, multi-client product
  // (see the Product and Multi-client design sections). Tentative start:
  // Jan '27 W1 (week 0); there is no confirmed date yet, so shifting every
  // week is enough to move the whole plan.
  {
    id: "monks-accesos",
    title: {
      es: "Accesos a las APIs",
      en: "API access",
      pt: "Acesso às APIs",
    },
    group: "infra",
    startWeek: 0,
    endWeek: 3,
    status: "planned",
    detail: {
      es: [
        "Proyecto de GCP en la org de Monks.",
        "Developer token de Google Ads con acceso estándar.",
        "App de Meta con revisión de permisos de anuncios.",
        "App de TikTok aprobada para la Marketing API.",
        "Corre en paralelo: es espera de aprobaciones, no desarrollo.",
      ],
      en: [
        "GCP project in the Monks org.",
        "Google Ads developer token with standard access.",
        "Meta app with ads permissions review.",
        "TikTok app approved for the Marketing API.",
        "Runs in parallel: it is waiting on approvals, not development.",
      ],
      pt: [
        "Projeto de GCP na org da Monks.",
        "Developer token do Google Ads com acesso padrão.",
        "App da Meta com revisão de permissões de anúncios.",
        "App do TikTok aprovado para a Marketing API.",
        "Corre em paralelo: é espera de aprovações, não desenvolvimento.",
      ],
    },
  },
  {
    id: "monks-dominio",
    title: {
      es: "Inmersión en el dominio",
      en: "Domain onboarding",
      pt: "Imersão no domínio",
    },
    group: "producto",
    startWeek: 0,
    endWeek: 1,
    status: "planned",
    detail: {
      es: [
        "Recorrido del código actual: envío, jobs y clientes de las plataformas.",
        "Reglas de cada plataforma por formato y objetivo.",
        "Copia inicial del código en el repositorio de Monks.",
      ],
      en: [
        "Walkthrough of the current code: deployment, jobs and platform clients.",
        "Rules for each platform by format and objective.",
        "Initial copy of the code into the Monks repository.",
      ],
      pt: [
        "Percurso pelo código atual: envio, jobs e clientes das plataformas.",
        "Regras de cada plataforma por formato e objetivo.",
        "Cópia inicial do código no repositório da Monks.",
      ],
    },
  },
  {
    id: "monks-cloud-run",
    title: {
      es: "La app en Cloud Run",
      en: "The app on Cloud Run",
      pt: "O app no Cloud Run",
    },
    group: "infra",
    startWeek: 2,
    endWeek: 4,
    status: "planned",
    dependsOn: ["monks-dominio"],
    detail: {
      es: [
        "Cloud Run, Cloud SQL, Storage, Jobs y Scheduler creados de forma automatizada.",
        "Despliegue automatizado con tests y migraciones.",
        "Login con las cuentas de Google de Monks.",
        "Un envío de prueba por tipo de campaña (Hito A).",
      ],
      en: [
        "Cloud Run, Cloud SQL, Storage, Jobs and Scheduler provisioned automatically.",
        "Automated deployment with tests and migrations.",
        "Login with Monks Google accounts.",
        "One test deployment per campaign type (Milestone A).",
      ],
      pt: [
        "Cloud Run, Cloud SQL, Storage, Jobs e Scheduler criados de forma automatizada.",
        "Deploy automatizado com testes e migrações.",
        "Login com as contas Google da Monks.",
        "Um envio de teste por tipo de campanha (Marco A).",
      ],
    },
  },
  {
    id: "monks-limpieza",
    title: {
      es: "Quitar módulos a medida",
      en: "Remove custom modules",
      pt: "Remover módulos sob medida",
    },
    group: "producto",
    startWeek: 5,
    endWeek: 5,
    status: "planned",
    dependsOn: ["monks-cloud-run"],
    detail: {
      es: [
        "Sacar las integraciones hechas a medida del cliente original: herramienta de planificación, códigos de tracking y fuentes de analítica.",
        "Sacar las reglas puntuales por mercado.",
        "Dejar los tests en verde sin esos módulos.",
      ],
      en: [
        "Remove the integrations built for the original client: planning tool, tracking codes and analytics sources.",
        "Remove one-off market-specific rules.",
        "Keep the tests green without those modules.",
      ],
      pt: [
        "Remover as integrações feitas sob medida para o cliente original: ferramenta de planejamento, códigos de tracking e fontes de analytics.",
        "Remover as regras pontuais por mercado.",
        "Deixar os testes verdes sem esses módulos.",
      ],
    },
  },
  {
    id: "monks-mercados",
    title: {
      es: "Mercados y Centro de Cuentas",
      en: "Markets and Account Center",
      pt: "Mercados e Central de Contas",
    },
    group: "producto",
    startWeek: 6,
    endWeek: 7,
    status: "planned",
    dependsOn: ["monks-limpieza"],
    detail: {
      es: [
        "Mercados y monedas configurables.",
        "Cuentas, páginas, píxeles, apps y feeds solo desde el Centro de Cuentas.",
        "Credenciales por cuenta, no por mercado.",
      ],
      en: [
        "Configurable markets and currencies.",
        "Accounts, pages, pixels, apps and feeds only from the Account Center.",
        "Credentials per account, not per market.",
      ],
      pt: [
        "Mercados e moedas configuráveis.",
        "Contas, páginas, pixels, apps e feeds apenas pela Central de Contas.",
        "Credenciais por conta, não por mercado.",
      ],
    },
  },
  {
    id: "monks-tracking",
    title: {
      es: "Nombres y tracking por plantilla",
      en: "Template-based naming and tracking",
      pt: "Nomes e tracking por template",
    },
    group: "producto",
    startWeek: 8,
    endWeek: 8,
    status: "planned",
    dependsOn: ["monks-mercados"],
    detail: {
      es: [
        "Plantilla de nombres de campaña por cliente.",
        "Plantilla de UTMs y códigos de tracking por cliente.",
      ],
      en: [
        "Campaign naming template per client.",
        "UTM and tracking code template per client.",
      ],
      pt: [
        "Template de nomes de campanha por cliente.",
        "Template de UTMs e códigos de tracking por cliente.",
      ],
    },
  },
  {
    id: "monks-brief-diseno",
    title: {
      es: "Diseño del brief",
      en: "Brief design",
      pt: "Design do brief",
    },
    group: "producto",
    startWeek: 9,
    endWeek: 10,
    status: "planned",
    dependsOn: ["monks-tracking"],
    detail: {
      es: [
        "Campos de Campaña, Línea y Pack creativo, validados con planners.",
        "Campos y validaciones según plataforma y formato.",
        "Plantilla de Sheets o Excel para importar.",
      ],
      en: [
        "Campaign, Line and Creative pack fields, validated with planners.",
        "Fields and validations by platform and format.",
        "Sheets or Excel template for importing.",
      ],
      pt: [
        "Campos de Campanha, Linha e Pacote criativo, validados com planners.",
        "Campos e validações conforme a plataforma e o formato.",
        "Template de Sheets ou Excel para importar.",
      ],
    },
  },
  {
    id: "monks-brief-app",
    title: {
      es: "Brief en la app",
      en: "Brief in the app",
      pt: "Brief no app",
    },
    group: "producto",
    startWeek: 11,
    endWeek: 12,
    status: "planned",
    dependsOn: ["monks-brief-diseno"],
    detail: {
      es: [
        "Formulario de brief y pantalla con la lista de briefs.",
        "Importación desde la plantilla, con errores por línea.",
      ],
      en: [
        "Brief form and a screen listing the briefs.",
        "Import from the template, with errors per line.",
      ],
      pt: [
        "Formulário de brief e tela com a lista de briefs.",
        "Importação a partir do template, com erros por linha.",
      ],
    },
  },
  {
    id: "monks-asistente",
    title: {
      es: "Envío desde el brief",
      en: "Deployment from the brief",
      pt: "Envio a partir do brief",
    },
    group: "producto",
    startWeek: 13,
    endWeek: 14,
    status: "planned",
    dependsOn: ["monks-brief-app"],
    detail: {
      es: [
        "El asistente de envío lee el brief con campos explícitos.",
        "Probar cada tipo de envío contra las plataformas.",
      ],
      en: [
        "The deployment wizard reads the brief with explicit fields.",
        "Test each deployment type against the platforms.",
      ],
      pt: [
        "O assistente de envio lê o brief com campos explícitos.",
        "Testar cada tipo de envio nas plataformas.",
      ],
    },
  },
  {
    id: "monks-creativos",
    title: {
      es: "Creativos por línea",
      en: "Creatives per line",
      pt: "Criativos por linha",
    },
    group: "producto",
    startWeek: 15,
    endWeek: 16,
    status: "planned",
    dependsOn: ["monks-asistente"],
    detail: {
      es: [
        "Subida de archivos a cada línea del brief.",
        "Detección de tamaño, proporción y duración.",
        "Aviso de formas faltantes según el formato.",
        "Packs reutilizables entre líneas.",
      ],
      en: [
        "File upload to each brief line.",
        "Detection of size, aspect ratio and duration.",
        "Warning for missing shapes required by the format.",
        "Packs reusable across lines.",
      ],
      pt: [
        "Upload de arquivos para cada linha do brief.",
        "Detecção de tamanho, proporção e duração.",
        "Aviso de formas faltantes conforme o formato.",
        "Pacotes reutilizáveis entre linhas.",
      ],
    },
  },
  {
    id: "monks-textos",
    title: {
      es: "Grilla de textos",
      en: "Copy grid",
      pt: "Grade de textos",
    },
    group: "producto",
    startWeek: 17,
    endWeek: 17,
    status: "planned",
    dependsOn: ["monks-creativos"],
    detail: {
      es: [
        "Títulos, descripciones y CTA por línea.",
        "Límites de caracteres de cada plataforma en vivo.",
        "Primer uso real del producto (Hito B).",
      ],
      en: [
        "Headlines, descriptions and CTA per line.",
        "Live character limits for each platform.",
        "First real use of the product (Milestone B).",
      ],
      pt: [
        "Títulos, descrições e CTA por linha.",
        "Limites de caracteres de cada plataforma em tempo real.",
        "Primeiro uso real do produto (Marco B).",
      ],
    },
  },
  {
    id: "monks-panel",
    title: {
      es: "Panel de clientes",
      en: "Client panel",
      pt: "Painel de clientes",
    },
    group: "multicliente",
    startWeek: 18,
    endWeek: 19,
    status: "planned",
    dependsOn: ["monks-textos"],
    detail: {
      es: [
        "Clientes, usuarios y membresías con roles.",
        "La app toma los datos del cliente elegido y valida la membresía antes de cada consulta.",
      ],
      en: [
        "Clients, users and memberships with roles.",
        "The app uses the selected client's data and checks membership before every query.",
      ],
      pt: [
        "Clientes, usuários e associações com papéis.",
        "O app usa os dados do cliente escolhido e valida a associação antes de cada consulta.",
      ],
    },
  },
  {
    id: "monks-alta",
    title: {
      es: "Alta automatizada",
      en: "Automated onboarding",
      pt: "Cadastro automatizado",
    },
    group: "multicliente",
    startWeek: 20,
    endWeek: 21,
    status: "planned",
    dependsOn: ["monks-panel"],
    detail: {
      es: [
        "Creación del dataset, el bucket, la cuenta de servicio, los secretos y el worker del cliente.",
        "Estados En creación, Activo y Error en el panel.",
        "Baja con la misma automatización.",
      ],
      en: [
        "Creation of the client's dataset, bucket, service account, secrets and worker.",
        "Creating, Active and Error states in the panel.",
        "Offboarding with the same automation.",
      ],
      pt: [
        "Criação do dataset, do bucket, da conta de serviço, dos segredos e do worker do cliente.",
        "Status Em criação, Ativo e Erro no painel.",
        "Descadastro com a mesma automação.",
      ],
    },
  },
  {
    id: "monks-tokens",
    title: {
      es: "Tokens por OAuth",
      en: "OAuth tokens",
      pt: "Tokens via OAuth",
    },
    group: "multicliente",
    startWeek: 22,
    endWeek: 22,
    status: "planned",
    dependsOn: ["monks-alta"],
    detail: {
      es: [
        "Conexión de Google Ads, Meta y TikTok desde el panel.",
        "Refresh token en un secreto del cliente.",
        "Job diario de tokens vencidos o revocados.",
      ],
      en: [
        "Connect Google Ads, Meta and TikTok from the panel.",
        "Refresh token stored in a client secret.",
        "Daily job for expired or revoked tokens.",
      ],
      pt: [
        "Conexão de Google Ads, Meta e TikTok pelo painel.",
        "Refresh token em um segredo do cliente.",
        "Job diário de tokens vencidos ou revogados.",
      ],
    },
  },
  {
    id: "monks-workers",
    title: {
      es: "Workers por cliente",
      en: "Per-client workers",
      pt: "Workers por cliente",
    },
    group: "multicliente",
    startWeek: 23,
    endWeek: 23,
    status: "planned",
    dependsOn: ["monks-tokens"],
    detail: {
      es: [
        "Ingestas de métricas como Cloud Run Jobs con la SA del cliente.",
        "Orquestador que programa las ejecuciones de cada cliente.",
      ],
      en: [
        "Metrics ingestion as Cloud Run Jobs with the client's SA.",
        "Orchestrator that schedules each client's runs.",
      ],
      pt: [
        "Ingestões de métricas como Cloud Run Jobs com a SA do cliente.",
        "Orquestrador que agenda as execuções de cada cliente.",
      ],
    },
  },
  {
    id: "monks-costos",
    title: {
      es: "Costos y versiones",
      en: "Costs and releases",
      pt: "Custos e versões",
    },
    group: "multicliente",
    startWeek: 24,
    endWeek: 25,
    status: "planned",
    dependsOn: ["monks-workers"],
    detail: {
      es: [
        "Label client_id en todos los recursos y costo por cliente en el panel.",
        "Cada release actualiza los recursos y los datasets de todos los clientes.",
        "Lista para varios clientes (Hito C).",
      ],
      en: [
        "client_id label on every resource and cost per client in the panel.",
        "Each release updates the resources and datasets of every client.",
        "Ready for multiple clients (Milestone C).",
      ],
      pt: [
        "Label client_id em todos os recursos e custo por cliente no painel.",
        "Cada release atualiza os recursos e os datasets de todos os clientes.",
        "Pronto para vários clientes (Marco C).",
      ],
    },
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
// (S1..S{WEEKS_PER_MONTH}, prefix per locale). Labels are resolved for `locale`.
export function buildTimeline(locale: Locale): Timeline {
  const totalWeeks = TIMELINE_MONTHS * WEEKS_PER_MONTH;
  const weeks: TimelineWeek[] = [];
  const months: TimelineMonth[] = [];

  for (let i = 0; i < totalWeeks; i++) {
    weeks.push({
      index: i,
      label: `${WEEK_PREFIX[locale]}${(i % WEEKS_PER_MONTH) + 1}`,
    });
  }

  for (let m = 0; m < TIMELINE_MONTHS; m++) {
    const absoluteMonth = TIMELINE_START.month + m;
    const monthOfYear = absoluteMonth % 12;
    const year = TIMELINE_START.year + Math.floor(absoluteMonth / 12);
    months.push({
      label: `${MONTH_ABBR[locale][monthOfYear]} '${String(year % 100).padStart(2, "0")}`,
      startIndex: m * WEEKS_PER_MONTH,
      span: WEEKS_PER_MONTH,
    });
  }

  return { weeks, months, totalWeeks };
}

// Human-readable "MMM YYYY · SN" label for a week index relative to the start.
export function formatWeekLabel(index: number, locale: Locale): string {
  const monthsFromStart = Math.floor(index / WEEKS_PER_MONTH);
  const weekInMonth = (index % WEEKS_PER_MONTH) + 1;
  const absolute = TIMELINE_START.month + monthsFromStart;
  const year = TIMELINE_START.year + Math.floor(absolute / 12);
  const monthOfYear = ((absolute % 12) + 12) % 12;
  return `${MONTH_ABBR[locale][monthOfYear]} ${year} · ${WEEK_PREFIX[locale]}${weekInMonth}`;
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
