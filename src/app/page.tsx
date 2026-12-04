import Link from "next/link";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import falabellaLogo from "../../public/logos/falabella-home.png";
import monksLogo from "../../public/logos/monks-home.webp";
import {
  AdjustmentsHorizontalIcon,
  BanknotesIcon,
  Bars3BottomLeftIcon,
  ShieldCheckIcon,
  BoltIcon,
  GlobeAltIcon,
  CheckBadgeIcon,
  BellAlertIcon,
  ClipboardDocumentCheckIcon,
  CircleStackIcon,
  DocumentTextIcon,
  LockClosedIcon,
  PaperAirplaneIcon,
  ArrowRightIcon,
} from "@heroicons/react/24/outline";
import { HeroBrand } from "@/components/landing/hero-brand";
import { CoreAnimation } from "@/components/landing/core-animation";
import { CoverageDiagramDynamic } from "@/components/landing/coverage-diagram-dynamic";
import { HomeSectionsGrid } from "@/components/landing/home-sections-grid";
import { LedgerDefinition } from "@/components/landing/ledger-definition";
import { OssTerm } from "@/components/landing/oss-term";
import { ScrollHint } from "@/components/landing/scroll-hint";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import type { L10n } from "@/i18n/config";
import { getL10n } from "@/i18n/server";

// `wip` marks what is not fully working yet, so the page never reads as 100% done.
const STEPS: { Icon: typeof ClipboardDocumentCheckIcon; title: L10n; body: L10n; wip?: L10n }[] = [
  {
    Icon: ClipboardDocumentCheckIcon,
    title: { es: "Brief", en: "Brief", pt: "Brief" },
    body: {
      es: "El equipo de medios carga el brief en la plataforma o lo importa desde una planilla. Cada línea se valida antes de llegar al envío.",
      en: "The media team loads the brief into the platform or imports it from a spreadsheet. Each line is validated before it reaches deployment.",
      pt: "A equipe de mídia carrega o brief na plataforma ou o importa de uma planilha. Cada linha é validada antes de chegar ao envio.",
    },
    wip: {
      es: "Hoy el brief llega desde la herramienta de planificación de Falabella.",
      en: "Today the brief comes from Falabella's planning tool.",
      pt: "Hoje o brief vem da ferramenta de planejamento da Falabella.",
    },
  },
  {
    Icon: PaperAirplaneIcon,
    title: { es: "Despliegue", en: "Deployment", pt: "Implantação" },
    body: {
      es: "Un asistente arma las campañas en Google Ads, Meta y TikTok con la nomenclatura y el tracking de cada cliente, y registra cada paso.",
      en: "A wizard builds the campaigns on Google Ads, Meta, and TikTok with each client's naming and tracking, and records every step.",
      pt: "Um assistente monta as campanhas no Google Ads, na Meta e no TikTok com a nomenclatura e o tracking de cada cliente, e registra cada etapa.",
    },
    wip: {
      es: "DV 360: hoy crea la campaña en borrador, sin creativos, segmentación ni resultados.",
      en: "DV 360: today it creates the campaign as a draft, without creatives, targeting or results.",
      pt: "DV 360: hoje cria a campanha como rascunho, sem criativos, segmentação nem resultados.",
    },
  },
  {
    Icon: CircleStackIcon,
    title: { es: "Datos", en: "Data", pt: "Dados" },
    body: {
      es: "Jobs programados traen los resultados de cada plataforma, así el plan y lo ejecutado se comparan en un mismo lugar.",
      en: "Scheduled jobs pull the results from each platform, so the plan and what actually ran are compared in one place.",
      pt: "Jobs agendados trazem os resultados de cada plataforma, assim o plano e o executado são comparados em um mesmo lugar.",
    },
  },
  {
    Icon: BellAlertIcon,
    title: { es: "Monitoreo", en: "Monitoring", pt: "Monitoramento" },
    body: {
      es: "Resultados y ritmo de gasto viven en un solo panel. Si una campaña se desvía o deja de gastar, el equipo recibe un aviso.",
      en: "Results and spend pacing live in a single dashboard. If a campaign drifts or stops spending, the team gets notified.",
      pt: "Resultados e ritmo de gasto ficam em um único painel. Se uma campanha se desvia ou para de gastar, a equipe recebe um aviso.",
    },
    wip: {
      es: "Los avisos por Slack y mail todavía no se envían.",
      en: "Slack and email notifications are not sent yet.",
      pt: "Os avisos por Slack e e-mail ainda não são enviados.",
    },
  },
];

const FALABELLA_RESULTS: { value: string; label: L10n }[] = [
  {
    value: "96%",
    label: {
      es: "de efectividad en las implementaciones",
      en: "implementation accuracy",
      pt: "de efetividade nas implementações",
    },
  },
  {
    value: "−93%",
    label: {
      es: "de tiempo de implementación",
      en: "implementation time",
      pt: "de tempo de implementação",
    },
  },
  {
    value: "190 h",
    label: {
      es: "ahorradas al equipo",
      en: "saved for the team",
      pt: "economizadas pela equipe",
    },
  },
  {
    value: "560",
    label: {
      es: "implementaciones automatizadas, 275 en Cyber Week",
      en: "automated implementations, 275 during Cyber Week",
      pt: "implementações automatizadas, 275 na Cyber Week",
    },
  },
];

const MULTI_CLIENT_POINTS: { Icon: typeof DocumentTextIcon; title: L10n; body: L10n }[] = [
  {
    Icon: DocumentTextIcon,
    title: { es: "Brief propio", en: "Built-in brief", pt: "Brief próprio" },
    body: {
      es: "El brief se carga dentro de la plataforma. No depende de la herramienta de planificación de cada cliente.",
      en: "The brief is loaded inside the platform. It does not depend on each client's planning tool.",
      pt: "O brief é carregado dentro da plataforma. Não depende da ferramenta de planejamento de cada cliente.",
    },
  },
  {
    Icon: AdjustmentsHorizontalIcon,
    title: {
      es: "Configuración por cliente",
      en: "Per-client configuration",
      pt: "Configuração por cliente",
    },
    body: {
      es: "Mercados, monedas, cuentas y nomenclatura se configuran para cada cliente, sin versiones distintas del código.",
      en: "Markets, currencies, accounts, and naming are configured per client, without separate versions of the code.",
      pt: "Mercados, moedas, contas e nomenclatura são configurados para cada cliente, sem versões diferentes do código.",
    },
  },
  {
    Icon: LockClosedIcon,
    title: { es: "Datos aislados", en: "Isolated data", pt: "Dados isolados" },
    body: {
      es: "Cada cliente tiene sus propios datos y credenciales. Cada persona ve solo los clientes a los que tiene acceso.",
      en: "Each client has its own data and credentials. Each person sees only the clients they have access to.",
      pt: "Cada cliente tem seus próprios dados e credenciais. Cada pessoa vê apenas os clientes aos quais tem acesso.",
    },
  },
  {
    Icon: BanknotesIcon,
    title: { es: "Costo visible", en: "Visible cost", pt: "Custo visível" },
    body: {
      es: "El costo de operar cada cliente se calcula todos los días, para controlar el margen de cada cuenta.",
      en: "The cost of running each client is calculated every day, to keep each account's margin under control.",
      pt: "O custo de operar cada cliente é calculado todos os dias, para controlar a margem de cada conta.",
    },
  },
];

const MULTI_CLIENT_MILESTONES: { weeks: L10n; title: L10n }[] = [
  {
    weeks: { es: "3–5 semanas", en: "3–5 weeks", pt: "3–5 semanas" },
    title: {
      es: "La plataforma corre en Monks",
      en: "The platform runs at Monks",
      pt: "A plataforma roda na Monks",
    },
  },
  {
    weeks: { es: "12–18 semanas", en: "12–18 weeks", pt: "12–18 semanas" },
    title: { es: "Primer uso real", en: "First real use", pt: "Primeiro uso real" },
  },
  {
    weeks: { es: "19–28 semanas", en: "19–28 weeks", pt: "19–28 semanas" },
    title: {
      es: "Lista para varios clientes",
      en: "Ready for multiple clients",
      pt: "Pronta para vários clientes",
    },
  },
];

const CAPABILITIES: { Icon: typeof ShieldCheckIcon; title: L10n; body: L10n }[] = [
  {
    Icon: ShieldCheckIcon,
    title: { es: "Gobernanza", en: "Governance", pt: "Governança" },
    body: {
      es: "Cada brief, envío y cambio queda registrado con su autor y su fecha. Las campañas nacen en pausa y se activan solo después de una revisión humana.",
      en: "Every brief, deployment, and change is recorded with its author and date. Campaigns are created paused and are activated only after a human review.",
      pt: "Cada brief, envio e alteração fica registrado com seu autor e sua data. As campanhas nascem pausadas e só são ativadas depois de uma revisão humana.",
    },
  },
  {
    Icon: BoltIcon,
    title: { es: "Velocidad operativa", en: "Operational speed", pt: "Velocidade operacional" },
    body: {
      es: "Un formulario reemplaza configurar campaña por campaña en Google Ads, Meta y TikTok. DV 360 está en desarrollo.",
      en: "A single form replaces setting up campaign by campaign on Google Ads, Meta, and TikTok. DV 360 is in development.",
      pt: "Um formulário substitui configurar campanha por campanha no Google Ads, na Meta e no TikTok. O DV 360 está em desenvolvimento.",
    },
  },
  {
    Icon: GlobeAltIcon,
    title: { es: "Escala", en: "Scale", pt: "Escala" },
    body: {
      es: "Varios clientes, mercados y monedas sobre la misma plataforma y el mismo equipo de soporte.",
      en: "Multiple clients, markets, and currencies on the same platform and the same support team.",
      pt: "Vários clientes, mercados e moedas na mesma plataforma e com a mesma equipe de suporte.",
    },
  },
  {
    Icon: CheckBadgeIcon,
    title: { es: "Consistencia", en: "Consistency", pt: "Consistência" },
    body: {
      es: "La misma configuración y la nomenclatura de cada cliente en cada envío cortan errores de tipeo y retrabajo.",
      en: "The same configuration and each client's naming on every deployment cut typos and rework.",
      pt: "A mesma configuração e a nomenclatura de cada cliente em cada envio eliminam erros de digitação e retrabalho.",
    },
  },
];

const SECURITY_POINTS: L10n[] = [
  {
    es: "Tokens y credenciales de cada cliente viven en servicios seguros: no se guardan en el código ni llegan al navegador.",
    en: "Each client's tokens and credentials live in secure services: they are never stored in the code or sent to the browser.",
    pt: "Tokens e credenciais de cada cliente ficam em serviços seguros: não são guardados no código nem chegam ao navegador.",
  },
  {
    es: "Cada componente usa una identidad propia con los permisos mínimos para operar.",
    en: "Each component uses its own identity with the minimum permissions it needs to operate.",
    pt: "Cada componente usa uma identidade própria com as permissões mínimas para operar.",
  },
  {
    es: "Media Ledger valida datos y acciones sensibles antes de tocar las plataformas.",
    en: "Media Ledger validates data and sensitive actions before touching the platforms.",
    pt: "O Media Ledger valida dados e ações sensíveis antes de tocar nas plataformas.",
  },
  {
    es: "El acceso entra con la cuenta corporativa, y cada persona ve solo los clientes a los que tiene acceso.",
    en: "Sign-in uses the corporate account, and each person sees only the clients they have access to.",
    pt: "O acesso é feito com a conta corporativa, e cada pessoa vê apenas os clientes aos quais tem acesso.",
  },
];

const ROADMAP_POINTS: L10n[] = [
  {
    es: "Validaciones agénticas que revisan cada paso y reducen trabajo manual antes del envío.",
    en: "Agentic validations that check each step and reduce manual work before deployment.",
    pt: "Validações agênticas que revisam cada etapa e reduzem o trabalho manual antes do envio.",
  },
  {
    es: "Modelos predictivos que marcan desvíos de performance antes de que afecten la campaña.",
    en: "Predictive models that flag performance deviations before they affect the campaign.",
    pt: "Modelos preditivos que sinalizam desvios de performance antes que afetem a campanha.",
  },
  {
    es: "Agentes que despliegan y optimizan campañas bajo reglas de negocio y controles de gobernanza.",
    en: "Agents that deploy and optimize campaigns under business rules and governance controls.",
    pt: "Agentes que implantam e otimizam campanhas sob regras de negócio e controles de governança.",
  },
  {
    es: "Integración con los procesos, roles y herramientas que cada equipo de medios ya usa.",
    en: "Integration with the processes, roles, and tools each media team already uses.",
    pt: "Integração com os processos, papéis e ferramentas que cada equipe de mídia já usa.",
  },
];

const SECTION_LINK_CLASS =
  "group inline-flex items-center gap-1.5 self-start text-sm font-semibold text-brand";

export default async function HomePage() {
  const t = await getTranslations("home");
  const l = await getL10n();
  const platforms = t("mediaPlatforms");

  return (
    <>
      {/* Home-only extra grain layered above the global body::after grain.
          Rendered at body level (not inside the max-width main) so it spans
          the full width and never shows a vertical seam at the content edges.
          Intentional exception to the single-grain convention, scoped to home. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[99998] opacity-20"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)'/%3E%3C/svg%3E\")",
          backgroundRepeat: "repeat",
          backgroundSize: "200px 200px",
          mixBlendMode: "multiply",
        }}
      />
      <LanguageSwitcher className="fixed top-5 right-8 z-40" />
      <main className="relative max-w-[1440px] mx-auto px-6 md:px-16">
      <section className="relative h-dvh overflow-hidden flex flex-col justify-center gap-8 md:gap-10 py-8">
        <HeroBrand />
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center -translate-y-[8vh]">
          <div className="h-full w-full opacity-90">
            <CoreAnimation />
          </div>
          <div className="-mt-[18vh] flex w-full shrink-0 justify-center opacity-85">
            <Image
              src={monksLogo}
              alt="Monks"
              priority
              sizes="(max-width: 768px) 140px, 160px"
              className="h-10 w-auto md:h-12"
            />
          </div>
        </div>

        <div className="shrink-0 mx-auto w-3/4 max-w-[75vw] mb-[16vh]">
          <HomeSectionsGrid />
        </div>

        <div className="absolute bottom-6 left-1/2 -translate-x-1/2">
          <ScrollHint targetId="home-more" label={t("hero.scrollDown")} />
        </div>
      </section>

      {/* Below-the-fold content: executive overview revealed on scroll. */}
      <section id="home-more" className="py-16 md:py-24">
        <header className="mb-12 border-y border-foreground/15 py-8 text-center">
          <h2 className="font-heading text-4xl md:text-5xl font-semibold tracking-tight text-foreground">
            {t("intro.title")}
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-foreground/65">
            {t("intro.lead", { platforms })}
          </p>
        </header>

        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_28vw] lg:items-center lg:gap-12 xl:gap-16">
          <div className="min-w-0 space-y-5">
            <p className="text-base leading-relaxed text-foreground/75 first-letter:float-left first-letter:mr-2 first-letter:font-heading first-letter:text-6xl first-letter:leading-[0.8] first-letter:text-brand">
              {t("intro.body1", { platforms })}
            </p>
            <p className="text-base leading-relaxed text-foreground/65">
              {t("intro.body2")}
            </p>
          </div>

          <div className="mx-auto w-full max-w-[28vw] lg:mx-0 lg:justify-self-end">
            <LedgerDefinition />
          </div>
        </div>

        {/* How it works */}
        <div className="mt-20">
          <h3 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
            {t("steps.title")}
          </h3>
          <ol className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <li key={step.title.es} className="relative p-5">
                <div className="flex items-center justify-between">
                  <step.Icon className="h-6 w-6 text-brand" />
                  <span className="font-heading text-2xl font-semibold text-foreground/25">
                    0{index + 1}
                  </span>
                </div>
                <p className="mt-4 text-base font-semibold tracking-tight text-foreground">
                  {l(step.title)}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-foreground/60">
                  {l(step.body)}
                </p>
                {step.wip ? (
                  <p className="mt-3 text-xs leading-relaxed text-foreground/55">
                    <span className="mr-1.5 inline-flex rounded-full bg-amber-50 px-2 py-0.5 font-semibold text-amber-700">
                      {t("wip")}
                    </span>
                    {l(step.wip)}
                  </p>
                ) : null}
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-20">
          <div className="grid grid-cols-[minmax(0,1fr)_35vw] items-center gap-12 xl:gap-16">
            <div className="min-w-0 space-y-6">
              <Image
                src={falabellaLogo}
                alt="Falabella"
                sizes="130px"
                className="h-8 w-auto"
              />
              <h3 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
                {t("falabella.title")}
              </h3>
              <p className="text-base leading-relaxed text-foreground/75">
                {t.rich("falabella.body", { oss: () => <OssTerm /> })}
              </p>
              <div className="space-y-5">
                <p className="text-sm font-semibold text-foreground/55">
                  {t("falabella.resultsTitle")}
                </p>
                <dl className="grid grid-cols-2 gap-x-6 gap-y-5">
                  {FALABELLA_RESULTS.map((result) => (
                    <div key={result.value}>
                      <dt className="sr-only">{l(result.label)}</dt>
                      <dd className="font-heading text-4xl font-semibold tabular-nums text-brand">
                        {result.value}
                      </dd>
                      <dd className="mt-1 text-sm leading-snug text-foreground/60">
                        {l(result.label)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
            <div className="w-full max-w-[35vw] justify-self-end">
              <CoverageDiagramDynamic />
            </div>
          </div>

          <figure className="mt-12 overflow-hidden rounded-xl border-2 border-brand/70 bg-black shadow-sm shadow-foreground/5">
            <video
              src="/landing/demo.mp4"
              poster="/landing/demo-poster.jpg"
              aria-label={t("falabella.videoLabel")}
              width={1716}
              height={1080}
              controls
              playsInline
              preload="none"
              className="block h-auto w-full"
            />
          </figure>
        </div>

        <div className="mt-20">
          <h3 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
            {t("multiClient.title")}
          </h3>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-foreground/65">
            {t("multiClient.body")}
          </p>
          <div className="mt-8 grid grid-cols-4 gap-5">
            {MULTI_CLIENT_POINTS.map((point) => (
              <div key={point.title.es} className="p-5">
                <point.Icon className="h-6 w-6 text-brand" />
                <p className="mt-4 text-base font-semibold tracking-tight text-foreground">
                  {l(point.title)}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-foreground/60">
                  {l(point.body)}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-8 grid grid-cols-3 gap-5">
            {MULTI_CLIENT_MILESTONES.map((milestone) => (
              <div
                key={milestone.title.es}
                className="rounded-xl border border-foreground/10 bg-white/40 px-5 py-4 backdrop-blur-sm"
              >
                <p className="font-heading text-2xl font-semibold tabular-nums text-foreground">
                  {l(milestone.weeks)}
                </p>
                <p className="mt-1 text-sm text-foreground/60">{l(milestone.title)}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-foreground/45">
            {t("multiClient.durationsNote")}
          </p>
          <div className="mt-6 flex gap-6">
            <Link href="/product" className={SECTION_LINK_CLASS}>
              {t("multiClient.productLink")}
              <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link href="/multi-client" className={SECTION_LINK_CLASS}>
              {t("multiClient.multiClientLink")}
              <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        {/* Business value */}
        <div className="mt-20">
          <h3 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
            {t("capabilities.title")}
          </h3>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {CAPABILITIES.map((capability) => (
              <div key={capability.title.es} className="flex gap-4 p-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-subtle">
                  <capability.Icon className="h-5 w-5 text-brand" />
                </span>
                <div>
                  <p className="text-base font-semibold tracking-tight text-foreground">
                    {l(capability.title)}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-foreground/60">
                    {l(capability.body)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Security + Roadmap */}
        <div className="mt-20 grid gap-6 lg:grid-cols-2">
          <div className="flex h-full flex-col rounded-2xl border border-foreground/10 bg-white/40 p-6 shadow-sm backdrop-blur-sm">
            <div className="flex items-center gap-2.5">
              <ShieldCheckIcon className="h-5 w-5 text-brand" />
              <h3 className="font-heading text-xl font-semibold tracking-tight text-foreground">
                {t("security.title")}
              </h3>
            </div>
            <ul className="mt-5 flex-1 space-y-3">
              {SECURITY_POINTS.map((point) => (
                <li
                  key={point.es}
                  className="flex gap-2.5 text-sm leading-relaxed text-foreground/65"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                  {l(point)}
                </li>
              ))}
            </ul>
            <Link href="/multi-client#riesgos" className={`${SECTION_LINK_CLASS} mt-6`}>
              {t("security.link")}
              <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="flex h-full flex-col rounded-2xl border border-foreground/10 bg-white/40 p-6 shadow-sm backdrop-blur-sm">
            <div className="flex items-center gap-2.5">
              <Bars3BottomLeftIcon className="h-5 w-5 text-brand" />
              <h3 className="font-heading text-xl font-semibold tracking-tight text-foreground">
                {t("roadmap.title")}
              </h3>
            </div>
            <ul className="mt-5 flex-1 space-y-3">
              {ROADMAP_POINTS.map((point) => (
                <li
                  key={point.es}
                  className="flex gap-2.5 text-sm leading-relaxed text-foreground/65"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                  {l(point)}
                </li>
              ))}
            </ul>
            <Link href="/roadmap" className={`${SECTION_LINK_CLASS} mt-6`}>
              {t("roadmap.link")}
              <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

      </section>
      </main>
    </>
  );
}
