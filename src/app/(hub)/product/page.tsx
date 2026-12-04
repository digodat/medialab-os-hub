import {
  ArrowRightIcon,
  ArrowsRightLeftIcon,
  CalendarDaysIcon,
  DocumentTextIcon,
  PhotoIcon,
} from "@heroicons/react/24/outline";
import { getTranslations } from "next-intl/server";
import type { ComponentType, ReactNode, SVGProps } from "react";

import { SectionAnchorLink } from "@/components/multi-client/section-anchor-link";
import type { L10n } from "@/i18n/config";
import { getL10n } from "@/i18n/server";

export async function generateMetadata() {
  const t = await getTranslations("common");
  return { title: t("sectionTitle", { section: t("nav.product") }) };
}

type HeroIcon = ComponentType<SVGProps<SVGSVGElement>>;

// Labels and intros live in messages under product.sections.<key>.
const SECTIONS = [
  { id: "punto-de-partida", key: "startingPoint", Icon: ArrowsRightLeftIcon },
  { id: "brief", key: "brief", Icon: DocumentTextIcon },
  { id: "creativos", key: "creatives", Icon: PhotoIcon },
  { id: "fases", key: "phases", Icon: CalendarDaysIcon },
] as const;

type Section = (typeof SECTIONS)[number];
type SectionId = Section["id"];

type Decision = "keep" | "generalize" | "replace" | "complete" | "later";

const DECISION_STYLES: Record<Decision, { label: L10n; className: string }> = {
  keep: {
    label: { es: "Se mantiene", en: "Kept", pt: "Mantido" },
    className: "bg-emerald-50 text-emerald-700",
  },
  generalize: {
    label: { es: "Se generaliza", en: "Generalized", pt: "Generalizado" },
    className: "bg-brand-subtle text-brand",
  },
  replace: {
    label: { es: "Se reemplaza", en: "Replaced", pt: "Substituído" },
    className: "bg-amber-50 text-amber-700",
  },
  complete: {
    label: { es: "Se completa", en: "To be completed", pt: "Será concluído" },
    className: "bg-sky-50 text-sky-700",
  },
  later: {
    label: { es: "Más adelante", en: "Later", pt: "Mais adiante" },
    className: "bg-foreground/5 text-foreground/55",
  },
};

// `wip` flags modules that exist but are not fully working yet.
const MODULES: { name: L10n; today: L10n; next: L10n; decision: Decision; wip?: boolean }[] = [
  {
    name: { es: "Brief", en: "Brief", pt: "Brief" },
    today: {
      es: "Lo envía la herramienta de planificación del cliente.",
      en: "Sent by the client's planning tool.",
      pt: "Enviado pela ferramenta de planejamento do cliente.",
    },
    next: {
      es: "Brief propio dentro de la app.",
      en: "Its own brief inside the app.",
      pt: "Brief próprio dentro do app.",
    },
    decision: "replace",
  },
  {
    name: { es: "Creativos", en: "Creatives", pt: "Criativos" },
    today: {
      es: "Llegan armados desde esa herramienta, agrupados por estrategia.",
      en: "Arrive ready-made from that tool, grouped by strategy.",
      pt: "Chegam prontos dessa ferramenta, agrupados por estratégia.",
    },
    next: {
      es: "Se suben en la app, atados a cada línea del brief.",
      en: "Uploaded in the app, tied to each brief line.",
      pt: "São enviados no app, vinculados a cada linha do brief.",
    },
    decision: "replace",
  },
  {
    name: {
      es: "Textos de los anuncios",
      en: "Ad copy",
      pt: "Textos dos anúncios",
    },
    today: {
      es: "Vienen dentro de esos paquetes.",
      en: "Come inside those packages.",
      pt: "Vêm dentro desses pacotes.",
    },
    next: {
      es: "Grilla por línea, importable desde una planilla.",
      en: "Grid per line, importable from a spreadsheet.",
      pt: "Grade por linha, importável de uma planilha.",
    },
    decision: "replace",
  },
  {
    name: {
      es: "Códigos de tracking",
      en: "Tracking codes",
      pt: "Códigos de tracking",
    },
    today: {
      es: "Convención y planillas propias del cliente.",
      en: "The client's own convention and spreadsheets.",
      pt: "Convenção e planilhas próprias do cliente.",
    },
    next: {
      es: "Plantilla de nombres y UTMs configurable por cliente.",
      en: "Naming and UTM template configurable per client.",
      pt: "Template de nomes e UTMs configurável por cliente.",
    },
    decision: "replace",
  },
  {
    name: {
      es: "Asistente de envío",
      en: "Deployment wizard",
      pt: "Assistente de envio",
    },
    today: {
      es: "Lee los datos y las nomenclaturas de esa herramienta.",
      en: "Reads the data and naming conventions from that tool.",
      pt: "Lê os dados e as nomenclaturas dessa ferramenta.",
    },
    next: {
      es: "Lee el brief propio, con campos explícitos.",
      en: "Reads its own brief, with explicit fields.",
      pt: "Lê o brief próprio, com campos explícitos.",
    },
    decision: "generalize",
  },
  {
    name: {
      es: "Centro de Cuentas",
      en: "Account Center",
      pt: "Central de Contas",
    },
    today: {
      es: "Cuentas, páginas y píxeles de los mercados actuales.",
      en: "Accounts, pages and pixels for the current markets.",
      pt: "Contas, páginas e pixels dos mercados atuais.",
    },
    next: {
      es: "Única fuente de cuentas, páginas, píxeles, apps y feeds.",
      en: "Single source for accounts, pages, pixels, apps and feeds.",
      pt: "Fonte única de contas, páginas, pixels, apps e feeds.",
    },
    decision: "generalize",
  },
  {
    name: {
      es: "Mercados y monedas",
      en: "Markets and currencies",
      pt: "Mercados e moedas",
    },
    today: {
      es: "Los tres mercados de la operación actual.",
      en: "The three markets of the current operation.",
      pt: "Os três mercados da operação atual.",
    },
    next: {
      es: "Configurables por cliente.",
      en: "Configurable per client.",
      pt: "Configuráveis por cliente.",
    },
    decision: "generalize",
  },
  {
    name: {
      es: "Optimización de presupuestos",
      en: "Budget optimization",
      pt: "Otimização de orçamentos",
    },
    today: {
      es: "Compara lo ejecutado contra el plan de la herramienta.",
      en: "Compares actual spend against the tool's plan.",
      pt: "Compara o executado com o plano da ferramenta.",
    },
    next: {
      es: "Compara contra el brief propio.",
      en: "Compares against its own brief.",
      pt: "Compara com o brief próprio.",
    },
    decision: "generalize",
  },
  {
    name: {
      es: "Envío a Google Ads, Meta y TikTok",
      en: "Deployment to Google Ads, Meta and TikTok",
      pt: "Envio para Google Ads, Meta e TikTok",
    },
    today: {
      es: "Nueve tipos de campaña y actualizaciones de Always On.",
      en: "Nine campaign types and Always On updates.",
      pt: "Nove tipos de campanha e atualizações de Always On.",
    },
    next: { es: "Sin cambios.", en: "No changes.", pt: "Sem mudanças." },
    decision: "keep",
  },
  {
    name: { es: "Envío a DV360", en: "Deployment to DV360", pt: "Envio para DV360" },
    today: {
      es: "Crea la campaña, el pedido de inserción y la línea en borrador. No sube creativos ni arma la segmentación, y todavía no trae resultados.",
      en: "Creates the campaign, insertion order and line item as drafts. It does not upload creatives or set up targeting, and it does not pull results yet.",
      pt: "Cria a campanha, o pedido de inserção e a linha como rascunho. Não envia criativos nem monta a segmentação, e ainda não traz resultados.",
    },
    next: {
      es: "Envío completo, con creativos, segmentación y resultados diarios.",
      en: "Full deployment, with creatives, targeting and daily results.",
      pt: "Envio completo, com criativos, segmentação e resultados diários.",
    },
    decision: "complete",
    wip: true,
  },
  {
    name: {
      es: "Jobs, reintentos y deshacer",
      en: "Jobs, retries and undo",
      pt: "Jobs, novas tentativas e desfazer",
    },
    today: {
      es: "Cada envío se sigue paso a paso.",
      en: "Each deployment is tracked step by step.",
      pt: "Cada envio é acompanhado passo a passo.",
    },
    next: { es: "Sin cambios.", en: "No changes.", pt: "Sem mudanças." },
    decision: "keep",
  },
  {
    name: {
      es: "Performance",
      en: "Performance",
      pt: "Performance",
    },
    today: {
      es: "Métricas diarias de Google Ads, Meta y TikTok.",
      en: "Daily metrics from Google Ads, Meta and TikTok.",
      pt: "Métricas diárias do Google Ads, da Meta e do TikTok.",
    },
    next: { es: "Suma DV360.", en: "Adds DV360.", pt: "Inclui o DV360." },
    decision: "keep",
  },
  {
    name: { es: "Alertas", en: "Alerts", pt: "Alertas" },
    today: {
      es: "Señales de ritmo de gasto dentro de la app. Todavía no se envían avisos.",
      en: "Spend pacing signals inside the app. No notifications are sent yet.",
      pt: "Sinais de ritmo de gasto dentro do app. Ainda não são enviados avisos.",
    },
    next: {
      es: "Avisos por Slack y mail cuando una campaña se desvía o deja de gastar.",
      en: "Slack and email notifications when a campaign drifts or stops spending.",
      pt: "Avisos por Slack e e-mail quando uma campanha se desvia ou para de gastar.",
    },
    decision: "complete",
    wip: true,
  },
  {
    name: { es: "Merchant Center", en: "Merchant Center", pt: "Merchant Center" },
    today: {
      es: "Feeds y etiquetas para Shopping y PMax.",
      en: "Feeds and labels for Shopping and PMax.",
      pt: "Feeds e rótulos para Shopping e PMax.",
    },
    next: {
      es: "Con los feeds de cada cliente y la nueva API de Merchant Center, porque Google apaga la actual a principios de 2027.",
      en: "With each client's feeds and the new Merchant Center API, since Google shuts down the current one in early 2027.",
      pt: "Com os feeds de cada cliente e a nova API do Merchant Center, porque o Google desliga a atual no início de 2027.",
    },
    decision: "keep",
  },
  {
    name: {
      es: "Ritmo de gasto y predicciones",
      en: "Spend pacing and predictions",
      pt: "Ritmo de gasto e previsões",
    },
    today: {
      es: "Usan fuentes de datos propias del cliente.",
      en: "Use the client's own data sources.",
      pt: "Usam fontes de dados próprias do cliente.",
    },
    next: {
      es: "Se rehacen sobre las métricas de las plataformas.",
      en: "Rebuilt on top of the platforms' metrics.",
      pt: "São refeitos sobre as métricas das plataformas.",
    },
    decision: "later",
  },
];

const BRIEF_FLOW: { title: L10n; description: L10n }[] = [
  {
    title: { es: "Formulario o plantilla", en: "Form or template", pt: "Formulário ou template" },
    description: {
      es: "Se carga en la app o se importa desde Sheets o Excel.",
      en: "Filled in the app or imported from Sheets or Excel.",
      pt: "Preenchido no app ou importado do Sheets ou Excel.",
    },
  },
  {
    title: { es: "Validación", en: "Validation", pt: "Validação" },
    description: {
      es: "Cada línea se valida contra las reglas de su plataforma y formato.",
      en: "Each line is validated against the rules of its platform and format.",
      pt: "Cada linha é validada contra as regras da sua plataforma e formato.",
    },
  },
  {
    title: { es: "Brief", en: "Brief", pt: "Brief" },
    description: {
      es: "Campañas y líneas con todos los datos del envío.",
      en: "Campaigns and lines with all the deployment data.",
      pt: "Campanhas e linhas com todos os dados do envio.",
    },
  },
  {
    title: { es: "Asistente de envío", en: "Deployment wizard", pt: "Assistente de envio" },
    description: {
      es: "Arma la campaña sin volver a preguntar lo que ya está en el brief.",
      en: "Builds the campaign without asking again for what is already in the brief.",
      pt: "Monta a campanha sem perguntar de novo o que já está no brief.",
    },
  },
];

const BRIEF_MODEL: { title: L10n; fields: L10n<string[]> }[] = [
  {
    title: { es: "Campaña", en: "Campaign", pt: "Campanha" },
    fields: {
      es: ["Cliente y marca", "Mercado y moneda", "Fechas de inicio y fin", "Tipo: vuelo o Always On"],
      en: ["Client and brand", "Market and currency", "Start and end dates", "Type: flight or Always On"],
      pt: ["Cliente e marca", "Mercado e moeda", "Datas de início e fim", "Tipo: flight ou Always On"],
    },
  },
  {
    title: { es: "Línea", en: "Line", pt: "Linha" },
    fields: {
      es: [
        "Plataforma, formato y objetivo",
        "Presupuesto y fechas",
        "Segmentación",
        "Productos: SKUs, catálogo o feed",
        "URL de destino y cuenta",
      ],
      en: [
        "Platform, format and objective",
        "Budget and dates",
        "Targeting",
        "Products: SKUs, catalog or feed",
        "Destination URL and account",
      ],
      pt: [
        "Plataforma, formato e objetivo",
        "Orçamento e datas",
        "Segmentação",
        "Produtos: SKUs, catálogo ou feed",
        "URL de destino e conta",
      ],
    },
  },
  {
    title: { es: "Pack creativo", en: "Creative pack", pt: "Pacote criativo" },
    fields: {
      es: ["Archivos con su forma y tamaño", "Títulos, descripciones y CTA"],
      en: ["Files with their shape and size", "Headlines, descriptions and CTA"],
      pt: ["Arquivos com sua forma e tamanho", "Títulos, descrições e CTA"],
    },
  },
];

const BRIEF_RULES: { title: L10n; description: L10n }[] = [
  {
    title: {
      es: "Nada escondido en un nombre",
      en: "Nothing hidden in a name",
      pt: "Nada escondido em um nome",
    },
    description: {
      es: "Mercado, plataforma, cuenta y códigos son campos. El nombre de la campaña se genera con una plantilla del cliente.",
      en: "Market, platform, account and codes are fields. The campaign name is generated from a client template.",
      pt: "Mercado, plataforma, conta e códigos são campos. O nome da campanha é gerado com um template do cliente.",
    },
  },
  {
    title: {
      es: "Campos según el formato",
      en: "Fields by format",
      pt: "Campos conforme o formato",
    },
    description: {
      es: "Una línea de Shopping pide feed y productos; una de Meta Tráfico pide página y URL. Solo se muestra lo que corresponde.",
      en: "A Shopping line asks for a feed and products; a Meta Traffic line asks for a page and URL. Only what applies is shown.",
      pt: "Uma linha de Shopping pede feed e produtos; uma de Meta Tráfego pede página e URL. Só aparece o que se aplica.",
    },
  },
  {
    title: {
      es: "Tracking por plantilla",
      en: "Template-based tracking",
      pt: "Tracking por template",
    },
    description: {
      es: "Cada cliente define una vez su convención de nombres y UTMs.",
      en: "Each client defines its naming and UTM convention once.",
      pt: "Cada cliente define uma vez sua convenção de nomes e UTMs.",
    },
  },
  {
    title: {
      es: "Validar al cargar",
      en: "Validate on entry",
      pt: "Validar ao preencher",
    },
    description: {
      es: "Un brief incompleto muestra el error en la línea antes de llegar al envío.",
      en: "An incomplete brief shows the error on the line before it reaches deployment.",
      pt: "Um brief incompleto mostra o erro na linha antes de chegar ao envio.",
    },
  },
];

const STAGE_FIRST: L10n = { es: "Primera versión", en: "First version", pt: "Primeira versão" };

const CREATIVE_OPTIONS: {
  title: L10n;
  stage: L10n;
  description: L10n;
  points: L10n<string[]>;
}[] = [
  {
    title: { es: "Creativos por línea", en: "Creatives per line", pt: "Criativos por linha" },
    stage: STAGE_FIRST,
    description: {
      es: "Se arrastran los archivos a cada línea del brief.",
      en: "Files are dragged onto each brief line.",
      pt: "Os arquivos são arrastados para cada linha do brief.",
    },
    points: {
      es: [
        "Detecta tamaño, proporción y duración.",
        "Avisa si falta una forma que el formato exige.",
        "Se guardan en el bucket del cliente.",
        "Un pack se puede reusar en varias líneas.",
      ],
      en: [
        "Detects size, aspect ratio and duration.",
        "Warns if a shape required by the format is missing.",
        "Stored in the client's bucket.",
        "A pack can be reused across several lines.",
      ],
      pt: [
        "Detecta tamanho, proporção e duração.",
        "Avisa se falta uma forma que o formato exige.",
        "São salvos no bucket do cliente.",
        "Um pacote pode ser reutilizado em várias linhas.",
      ],
    },
  },
  {
    title: { es: "Grilla de textos", en: "Copy grid", pt: "Grade de textos" },
    stage: STAGE_FIRST,
    description: {
      es: "Títulos, descripciones y CTA en una tabla editable por línea.",
      en: "Headlines, descriptions and CTA in an editable table per line.",
      pt: "Títulos, descrições e CTA em uma tabela editável por linha.",
    },
    points: {
      es: [
        "Límites de caracteres de cada plataforma en vivo.",
        "Se pegan desde una planilla o se importan con el brief.",
        "Se copian entre líneas parecidas.",
      ],
      en: [
        "Live character limits for each platform.",
        "Pasted from a spreadsheet or imported with the brief.",
        "Copied between similar lines.",
      ],
      pt: [
        "Limites de caracteres de cada plataforma em tempo real.",
        "São colados de uma planilha ou importados com o brief.",
        "São copiados entre linhas parecidas.",
      ],
    },
  },
  {
    title: {
      es: "Textos sugeridos con IA",
      en: "AI-suggested copy",
      pt: "Textos sugeridos com IA",
    },
    stage: { es: "Opcional", en: "Optional", pt: "Opcional" },
    description: {
      es: "Propone variantes a partir del producto, la landing y el tono de la marca.",
      en: "Suggests variants based on the product, the landing page and the brand's tone.",
      pt: "Propõe variações a partir do produto, da landing e do tom da marca.",
    },
    points: {
      es: ["Respeta los límites de cada formato.", "Nada se envía sin aprobación de una persona."],
      en: ["Respects each format's limits.", "Nothing is deployed without a person's approval."],
      pt: ["Respeita os limites de cada formato.", "Nada é enviado sem aprovação de uma pessoa."],
    },
  },
  {
    title: {
      es: "Carpeta de Drive por línea",
      en: "Drive folder per line",
      pt: "Pasta do Drive por linha",
    },
    stage: { es: "Más adelante", en: "Later", pt: "Mais adiante" },
    description: {
      es: "Para equipos que ya trabajan con el estudio en Drive.",
      en: "For teams that already work with the studio in Drive.",
      pt: "Para equipes que já trabalham com o estúdio no Drive.",
    },
    points: {
      es: ["La app lee una carpeta compartida y arma los packs."],
      en: ["The app reads a shared folder and builds the packs."],
      pt: ["O app lê uma pasta compartilhada e monta os pacotes."],
    },
  },
];

const PHASES: { name: L10n; scope: L10n; weeks: L10n; milestone?: string }[] = [
  {
    name: { es: "Preparación", en: "Preparation", pt: "Preparação" },
    scope: {
      es: "Conocimiento del dominio y accesos a las APIs de las plataformas.",
      en: "Domain knowledge and access to the platform APIs.",
      pt: "Conhecimento do domínio e acesso às APIs das plataformas.",
    },
    weeks: { es: "1–1,5", en: "1–1.5", pt: "1–1,5" },
  },
  {
    name: {
      es: "La app corre en Monks",
      en: "The app runs at Monks",
      pt: "O app roda na Monks",
    },
    scope: {
      es: "Cloud Run, Cloud SQL, login de Google, despliegue automatizado y un envío de prueba por tipo.",
      en: "Cloud Run, Cloud SQL, Google login, automated deployment and one test deployment per type.",
      pt: "Cloud Run, Cloud SQL, login do Google, deploy automatizado e um envio de teste por tipo.",
    },
    weeks: { es: "1,5–2,5", en: "1.5–2.5", pt: "1,5–2,5" },
    milestone: "A",
  },
  {
    name: { es: "Núcleo general", en: "General core", pt: "Núcleo geral" },
    scope: {
      es: "Mercados configurables, Centro de Cuentas como única fuente, nombres y tracking por plantilla.",
      en: "Configurable markets, Account Center as the single source, template-based naming and tracking.",
      pt: "Mercados configuráveis, Central de Contas como fonte única, nomes e tracking por template.",
    },
    weeks: { es: "2,5–3,5", en: "2.5–3.5", pt: "2,5–3,5" },
  },
  {
    name: { es: "Brief general", en: "General brief", pt: "Brief geral" },
    scope: {
      es: "Modelo del brief, formulario, importación de plantilla y asistente de envío sobre el brief.",
      en: "Brief model, form, template import and the deployment wizard on top of the brief.",
      pt: "Modelo do brief, formulário, importação de template e assistente de envio sobre o brief.",
    },
    weeks: { es: "3,5–5", en: "3.5–5", pt: "3,5–5" },
  },
  {
    name: { es: "Creativos y textos", en: "Creatives and copy", pt: "Criativos e textos" },
    scope: {
      es: "Carga de creativos por línea y grilla de textos.",
      en: "Creative upload per line and copy grid.",
      pt: "Upload de criativos por linha e grade de textos.",
    },
    weeks: { es: "1,5–2,5", en: "1.5–2.5", pt: "1,5–2,5" },
    milestone: "B",
  },
  {
    name: { es: "Multicliente", en: "Multi-client", pt: "Multicliente" },
    scope: {
      es: "Panel de clientes y membresías, alta automatizada, tokens por OAuth, workers por cliente, costo por cliente y releases a todos los clientes.",
      en: "Client and membership panel, automated onboarding, OAuth tokens, per-client workers, cost per client and releases to every client.",
      pt: "Painel de clientes e associações, cadastro automatizado, tokens via OAuth, workers por cliente, custo por cliente e releases para todos os clientes.",
    },
    weeks: { es: "6–8", en: "6–8", pt: "6–8" },
    milestone: "C",
  },
];

const MILESTONES: { id: string; title: L10n; weeks: L10n }[] = [
  {
    id: "A",
    title: { es: "La app corre en Monks", en: "The app runs at Monks", pt: "O app roda na Monks" },
    weeks: { es: "3–5 semanas", en: "3–5 weeks", pt: "3–5 semanas" },
  },
  {
    id: "B",
    title: { es: "Primer uso real", en: "First real use", pt: "Primeiro uso real" },
    weeks: { es: "12–18 semanas", en: "12–18 weeks", pt: "12–18 semanas" },
  },
  {
    id: "C",
    title: {
      es: "Lista para varios clientes",
      en: "Ready for multiple clients",
      pt: "Pronto para vários clientes",
    },
    weeks: { es: "19–28 semanas", en: "19–28 weeks", pt: "19–28 semanas" },
  },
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

export default async function ProductPage() {
  const t = await getTranslations("product");
  const l = await getL10n();

  // Shared props for each SectionBlock, taken from SECTIONS and the messages.
  const section = (index: number) => {
    const { id, key, Icon }: Section = SECTIONS[index];
    return {
      id,
      Icon,
      title: t(`sections.${key}.label`),
      intro: t(`sections.${key}.intro`),
    };
  };

  return (
    <div className="space-y-20 py-16">
      <div className="space-y-6">
        <p className="max-w-3xl text-base leading-relaxed text-foreground/65">{t("intro")}</p>
        <nav aria-label={t("sectionNavLabel")} className="flex flex-wrap gap-2">
          {SECTIONS.map(({ id, key, Icon }) => (
            <SectionAnchorLink
              key={id}
              targetId={id}
              className="inline-flex items-center gap-1.5 rounded-full border border-foreground/10 bg-white/50 px-3.5 py-1.5 text-sm font-semibold text-foreground/60 backdrop-blur-sm transition-colors hover:border-brand/40 hover:text-brand"
            >
              <Icon className="h-4 w-4" />
              {t(`sections.${key}.label`)}
            </SectionAnchorLink>
          ))}
        </nav>
      </div>

      <SectionBlock {...section(0)}>
        <div className="overflow-hidden rounded-2xl border border-foreground/10 bg-white/50 backdrop-blur-sm">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-foreground/10 text-xs uppercase tracking-wide text-foreground/45">
                <th className="w-1/4 px-5 py-3 font-bold">{t("modulesTable.module")}</th>
                <th className="px-5 py-3 font-bold">{t("modulesTable.today")}</th>
                <th className="px-5 py-3 font-bold">{t("modulesTable.monksVersion")}</th>
                <th className="w-36 px-5 py-3 font-bold">{t("modulesTable.decision")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-foreground/10">
              {MODULES.map((row) => {
                const decision = DECISION_STYLES[row.decision];
                return (
                  <tr key={row.name.es}>
                    <td className="px-5 py-3.5 align-top font-semibold text-foreground">
                      {l(row.name)}
                      {row.wip ? (
                        <span className="mt-1 block w-fit rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700">
                          {t("modulesTable.wip")}
                        </span>
                      ) : null}
                    </td>
                    <td className="px-5 py-3.5 align-top leading-relaxed text-foreground/60">{l(row.today)}</td>
                    <td className="px-5 py-3.5 align-top leading-relaxed text-foreground/60">{l(row.next)}</td>
                    <td className="px-5 py-3.5 align-top">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${decision.className}`}
                      >
                        {l(decision.label)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </SectionBlock>

      <SectionBlock {...section(1)}>
        <div className="flex items-stretch gap-3">
          {BRIEF_FLOW.map((step, index) => (
            <div key={step.title.es} className="flex flex-1 items-center gap-3">
              <div className={`${CARD} h-full flex-1`}>
                <p className="text-sm font-semibold tracking-tight text-foreground">{l(step.title)}</p>
                <p className="mt-1 text-sm leading-relaxed text-foreground/55">{l(step.description)}</p>
              </div>
              {index < BRIEF_FLOW.length - 1 ? (
                <ArrowRightIcon className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
              ) : null}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-4">
          {BRIEF_MODEL.map((level) => (
            <div key={level.title.es} className={CARD}>
              <p className="text-xs font-bold uppercase tracking-wide text-brand">{l(level.title)}</p>
              <ul className="mt-2 space-y-1 text-sm leading-relaxed text-foreground/60">
                {l(level.fields).map((field) => (
                  <li key={field}>{field}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-4 gap-4">
          {BRIEF_RULES.map((rule) => (
            <div key={rule.title.es} className={CARD}>
              <p className="text-sm font-semibold tracking-tight text-foreground">{l(rule.title)}</p>
              <p className="mt-1 text-sm leading-relaxed text-foreground/55">{l(rule.description)}</p>
            </div>
          ))}
        </div>
      </SectionBlock>

      <SectionBlock {...section(2)}>
        <div className="grid grid-cols-4 gap-4">
          {CREATIVE_OPTIONS.map((option) => (
            <div key={option.title.es} className={`${CARD} space-y-2`}>
              <span className="inline-flex rounded-full bg-brand-subtle px-2.5 py-0.5 text-xs font-semibold text-brand">
                {l(option.stage)}
              </span>
              <p className="text-sm font-semibold tracking-tight text-foreground">{l(option.title)}</p>
              <p className="text-sm leading-relaxed text-foreground/55">{l(option.description)}</p>
              <ul className="list-disc space-y-1 pl-4 text-sm leading-relaxed text-foreground/55">
                {l(option.points).map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </SectionBlock>

      <SectionBlock {...section(3)}>
        <div className="grid grid-cols-3 gap-4">
          {MILESTONES.map((milestone) => (
            <div key={milestone.id} className={CARD}>
              <p className="text-xs font-bold uppercase tracking-wide text-brand">
                {t("milestone", { id: milestone.id })}
              </p>
              <p className="mt-1 text-sm font-semibold tracking-tight text-foreground">{l(milestone.title)}</p>
              <p className="mt-1 font-heading text-2xl font-semibold tabular-nums text-foreground">
                {l(milestone.weeks)}
              </p>
            </div>
          ))}
        </div>

        <div className="overflow-hidden rounded-2xl border border-foreground/10 bg-white/50 backdrop-blur-sm">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-foreground/10 text-xs uppercase tracking-wide text-foreground/45">
                <th className="w-1/4 px-5 py-3 font-bold">{t("phasesTable.phase")}</th>
                <th className="px-5 py-3 font-bold">{t("phasesTable.scope")}</th>
                <th className="w-32 px-5 py-3 text-right font-bold">{t("phasesTable.weeks")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-foreground/10">
              {PHASES.map((phase) => (
                <tr key={phase.name.es}>
                  <td className="px-5 py-3.5 align-top font-semibold text-foreground">
                    {l(phase.name)}
                    {phase.milestone ? (
                      <span className="ml-2 inline-flex rounded-full bg-brand-subtle px-2 py-0.5 text-xs font-semibold text-brand">
                        {t("milestone", { id: phase.milestone })}
                      </span>
                    ) : null}
                  </td>
                  <td className="px-5 py-3.5 align-top leading-relaxed text-foreground/60">{l(phase.scope)}</td>
                  <td className="px-5 py-3.5 text-right align-top tabular-nums text-foreground/75">
                    {l(phase.weeks)}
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
