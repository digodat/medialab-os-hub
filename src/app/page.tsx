import Link from "next/link";
import Image from "next/image";
import falabellaLogo from "../../public/logos/falabella-home.png";
import monksLogo from "../../public/logos/monks-home.webp";
import screen4Screenshot from "../../public/landing/screen4.webp";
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

const MEDIA_PLATFORMS = "Google Ads, Meta, TikTok y DV 360";

const STEPS = [
  {
    Icon: ClipboardDocumentCheckIcon,
    title: "Brief",
    body: "El equipo de medios carga el brief en la plataforma o lo importa desde una planilla. Cada línea se valida antes de llegar al envío.",
  },
  {
    Icon: PaperAirplaneIcon,
    title: "Despliegue",
    body: `Un asistente arma las campañas en ${MEDIA_PLATFORMS} con la nomenclatura y el tracking de cada cliente, y registra cada paso.`,
  },
  {
    Icon: CircleStackIcon,
    title: "Datos",
    body: "Jobs programados traen los resultados de cada plataforma, así el plan y lo ejecutado se comparan en un mismo lugar.",
  },
  {
    Icon: BellAlertIcon,
    title: "Monitoreo",
    body: "Resultados y alertas viven en un solo panel. Si una campaña se desvía o deja de gastar, el equipo recibe un aviso.",
  },
];

const FALABELLA_RESULTS = [
  { value: "96%", label: "de efectividad en las implementaciones" },
  { value: "−93%", label: "de tiempo de implementación" },
  { value: "190 h", label: "ahorradas al equipo" },
  { value: "560", label: "implementaciones automatizadas, 275 en Cyber Week" },
];

const MULTI_CLIENT_POINTS = [
  {
    Icon: DocumentTextIcon,
    title: "Brief propio",
    body: "El brief se carga dentro de la plataforma. No depende de la herramienta de planificación de cada cliente.",
  },
  {
    Icon: AdjustmentsHorizontalIcon,
    title: "Configuración por cliente",
    body: "Mercados, monedas, cuentas y nomenclatura se configuran para cada cliente, sin versiones distintas del código.",
  },
  {
    Icon: LockClosedIcon,
    title: "Datos aislados",
    body: "Cada cliente tiene sus propios datos y credenciales. Cada persona ve solo los clientes a los que tiene acceso.",
  },
  {
    Icon: BanknotesIcon,
    title: "Costo visible",
    body: "El costo de operar cada cliente se calcula todos los días, para controlar el margen de cada cuenta.",
  },
];

const MULTI_CLIENT_MILESTONES = [
  { weeks: "3–5 semanas", title: "La plataforma corre en Monks" },
  { weeks: "12–18 semanas", title: "Primer uso real" },
  { weeks: "19–28 semanas", title: "Lista para varios clientes" },
];

const CAPABILITIES = [
  {
    Icon: ShieldCheckIcon,
    title: "Gobernanza",
    body: "Cada brief, envío y cambio queda registrado con su autor y su fecha. Las campañas nacen en pausa y se activan solo después de una revisión humana.",
  },
  {
    Icon: BoltIcon,
    title: "Velocidad operativa",
    body: `Un formulario reemplaza configurar campaña por campaña en ${MEDIA_PLATFORMS}.`,
  },
  {
    Icon: GlobeAltIcon,
    title: "Escala",
    body: "Varios clientes, mercados y monedas sobre la misma plataforma y el mismo equipo de soporte.",
  },
  {
    Icon: CheckBadgeIcon,
    title: "Consistencia",
    body: "La misma configuración y la nomenclatura de cada cliente en cada envío cortan errores de tipeo y retrabajo.",
  },
];

const SECURITY_POINTS = [
  "Tokens y credenciales de cada cliente viven en servicios seguros: no se guardan en el código ni llegan al navegador.",
  "Cada componente usa una identidad propia con los permisos mínimos para operar.",
  "Media Ledger valida datos y acciones sensibles antes de tocar las plataformas.",
  "El acceso entra con la cuenta corporativa, y cada persona ve solo los clientes a los que tiene acceso.",
];

const ROADMAP_POINTS = [
  "Validaciones agénticas que revisan cada paso y reducen trabajo manual antes del envío.",
  "Modelos predictivos que marcan desvíos de performance antes de que afecten la campaña.",
  "Agentes que despliegan y optimizan campañas bajo reglas de negocio y controles de gobernanza.",
  "Integración con los procesos, roles y herramientas que cada equipo de medios ya usa.",
];

const SECTION_LINK_CLASS =
  "group inline-flex items-center gap-1.5 self-start text-sm font-semibold text-brand";

export default function HomePage() {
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
          <ScrollHint targetId="home-more" />
        </div>
      </section>

      {/* Below-the-fold content: executive overview revealed on scroll. */}
      <section id="home-more" className="py-16 md:py-24">
        <header className="mb-12 border-y border-foreground/15 py-8 text-center">
          <h2 className="font-heading text-4xl md:text-5xl font-semibold tracking-tight text-foreground">
            Una sola plataforma para operar los medios de cada cliente
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-foreground/65">
            Media Ledger centraliza y automatiza el despliegue de campañas en{" "}
            {MEDIA_PLATFORMS} y registra cada paso. Nació con Falabella y está
            diseñada para llevarse a todos los clientes de medios de Monks.
          </p>
        </header>

        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_28vw] lg:items-center lg:gap-12 xl:gap-16">
          <div className="min-w-0 space-y-5">
            <p className="text-base leading-relaxed text-foreground/75 first-letter:float-left first-letter:mr-2 first-letter:font-heading first-letter:text-6xl first-letter:leading-[0.8] first-letter:text-brand">
              Media Ledger es la plataforma de Monks que automatiza el despliegue
              de campañas publicitarias en {MEDIA_PLATFORMS}. Los equipos de
              medios cargan el brief, la plataforma arma las campañas en cada
              plataforma y deja registro de cada paso, sin cambiar de cuenta ni
              configurar campaña por campaña.
            </p>
            <p className="text-base leading-relaxed text-foreground/65">
              Hoy ese trabajo es manual y repetitivo. Media Ledger lo acorta y lo
              estandariza. Las campañas nacen en pausa y la inversión se activa
              solo después de una revisión humana.
            </p>
          </div>

          <div className="mx-auto w-full max-w-[28vw] lg:mx-0 lg:justify-self-end">
            <LedgerDefinition />
          </div>
        </div>

        {/* How it works */}
        <div className="mt-20">
          <h3 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
            Del brief a la campaña en vivo
          </h3>
          <ol className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <li key={step.title} className="relative p-5">
                <div className="flex items-center justify-between">
                  <step.Icon className="h-6 w-6 text-brand" />
                  <span className="font-heading text-2xl font-semibold text-foreground/25">
                    0{index + 1}
                  </span>
                </div>
                <p className="mt-4 text-base font-semibold tracking-tight text-foreground">
                  {step.title}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-foreground/60">
                  {step.body}
                </p>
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
                Nació con Falabella
              </h3>
              <p className="text-base leading-relaxed text-foreground/75">
                La primera versión está en producción y opera la inversión de
                Falabella en Chile, Colombia y Perú. Toma las estrategias de medios
                aprobadas en <OssTerm /> y las despliega en las cuatro plataformas
                desde un solo flujo, sin cambiar de cuenta ni configurar cada
                campaña a mano.
              </p>
              <div className="space-y-5">
                <p className="text-sm font-semibold text-foreground/55">
                  Resultados desde su salida a producción
                </p>
                <dl className="grid grid-cols-2 gap-x-6 gap-y-5">
                  {FALABELLA_RESULTS.map((result) => (
                    <div key={result.label}>
                      <dt className="sr-only">{result.label}</dt>
                      <dd className="font-heading text-4xl font-semibold tabular-nums text-brand">
                        {result.value}
                      </dd>
                      <dd className="mt-1 text-sm leading-snug text-foreground/60">
                        {result.label}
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

          <figure className="mt-12 overflow-hidden rounded-xl border-2 border-brand/70 bg-white shadow-sm shadow-foreground/5">
            <Image
              src={screen4Screenshot}
              alt="Captura de pantalla de la versión de Falabella con la vista de campañas de OSS"
              width={1440}
              height={781}
              className="h-auto w-full"
              sizes="(max-width: 1440px) 100vw, 1440px"
            />
          </figure>
        </div>

        <div className="mt-20">
          <h3 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
            De Falabella a todos los clientes
          </h3>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-foreground/65">
            La versión para Monks parte del mismo código. El envío a las
            plataformas, los jobs y la performance se mantienen; lo que cambia es
            la entrada y la forma de operar varios clientes sobre una misma
            plataforma.
          </p>
          <div className="mt-8 grid grid-cols-4 gap-5">
            {MULTI_CLIENT_POINTS.map((point) => (
              <div key={point.title} className="p-5">
                <point.Icon className="h-6 w-6 text-brand" />
                <p className="mt-4 text-base font-semibold tracking-tight text-foreground">
                  {point.title}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-foreground/60">
                  {point.body}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-8 grid grid-cols-3 gap-5">
            {MULTI_CLIENT_MILESTONES.map((milestone) => (
              <div
                key={milestone.title}
                className="rounded-xl border border-foreground/10 bg-white/40 px-5 py-4 backdrop-blur-sm"
              >
                <p className="font-heading text-2xl font-semibold tabular-nums text-foreground">
                  {milestone.weeks}
                </p>
                <p className="mt-1 text-sm text-foreground/60">{milestone.title}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-foreground/45">
            Duraciones estimadas desde el inicio del trabajo.
          </p>
          <div className="mt-6 flex gap-6">
            <Link href="/product" className={SECTION_LINK_CLASS}>
              Ver el producto
              <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link href="/multi-client" className={SECTION_LINK_CLASS}>
              Ver el diseño multicliente
              <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        {/* Business value */}
        <div className="mt-20">
          <h3 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
            Más velocidad, menos riesgo
          </h3>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {CAPABILITIES.map((capability) => (
              <div key={capability.title} className="flex gap-4 p-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-subtle">
                  <capability.Icon className="h-5 w-5 text-brand" />
                </span>
                <div>
                  <p className="text-base font-semibold tracking-tight text-foreground">
                    {capability.title}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-foreground/60">
                    {capability.body}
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
                Seguridad por diseño
              </h3>
            </div>
            <ul className="mt-5 flex-1 space-y-3">
              {SECURITY_POINTS.map((point) => (
                <li
                  key={point}
                  className="flex gap-2.5 text-sm leading-relaxed text-foreground/65"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                  {point}
                </li>
              ))}
            </ul>
            <Link href="/security" className={`${SECTION_LINK_CLASS} mt-6`}>
              Ver el estado de seguridad
              <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="flex h-full flex-col rounded-2xl border border-foreground/10 bg-white/40 p-6 shadow-sm backdrop-blur-sm">
            <div className="flex items-center gap-2.5">
              <Bars3BottomLeftIcon className="h-5 w-5 text-brand" />
              <h3 className="font-heading text-xl font-semibold tracking-tight text-foreground">
                Hacia dónde va
              </h3>
            </div>
            <ul className="mt-5 flex-1 space-y-3">
              {ROADMAP_POINTS.map((point) => (
                <li
                  key={point}
                  className="flex gap-2.5 text-sm leading-relaxed text-foreground/65"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                  {point}
                </li>
              ))}
            </ul>
            <Link href="/roadmap" className={`${SECTION_LINK_CLASS} mt-6`}>
              Ver la hoja de ruta
              <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

      </section>
      </main>
    </>
  );
}
