import {
  BanknotesIcon,
  CircleStackIcon,
  ExclamationTriangleIcon,
  KeyIcon,
  RocketLaunchIcon,
  ShieldCheckIcon,
  Squares2X2Icon,
  UserPlusIcon,
} from "@heroicons/react/24/outline";
import type { ComponentType, ReactNode, SVGProps } from "react";

import { FlowDiagramDynamic } from "@/components/multi-client/flow-diagram-dynamic";
import { SectionAnchorLink } from "@/components/multi-client/section-anchor-link";

export const metadata = {
  title: "Diseño multicliente — Medialab OS Hub",
};

type HeroIcon = ComponentType<SVGProps<SVGSVGElement>>;

const SECTIONS = [
  { id: "modelo", label: "Modelo", Icon: Squares2X2Icon },
  { id: "arquitectura", label: "Arquitectura", Icon: CircleStackIcon },
  { id: "alta", label: "Alta de clientes", Icon: UserPlusIcon },
  { id: "tokens", label: "Tokens", Icon: KeyIcon },
  { id: "permisos", label: "Permisos", Icon: ShieldCheckIcon },
  { id: "costos", label: "Costo por cliente", Icon: BanknotesIcon },
  { id: "riesgos", label: "Riesgos", Icon: ExclamationTriangleIcon },
  { id: "versiones", label: "Versiones", Icon: RocketLaunchIcon },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

const MODEL_PROPERTIES = [
  {
    title: "Un deploy, una migración",
    description: "La app y los workers se despliegan una sola vez para todos los clientes.",
  },
  {
    title: "Costo por cliente",
    description: "Exacto en lo variable y prorrateado en lo fijo.",
  },
  {
    title: "Aislamiento",
    description: "Datos y credenciales aislados por cliente; la app es compartida.",
  },
  {
    title: "Soporte bajo",
    description: "Un solo proyecto de GCP y una sola app para operar.",
  },
];

const RISKS = [
  {
    risk: "Acceso a datos de otros clientes",
    mitigation:
      "Los permisos de datos se limitan a la base, el bucket o el secreto de cada cliente (en Cloud SQL, con condiciones de IAM sobre la instancia). No hay roles básicos (Owner, Editor) en producción.",
  },
  {
    risk: "Cuotas del proyecto compartidas",
    mitigation: "Colas y límites de concurrencia por cliente.",
  },
  {
    risk: "Límite de 100 service accounts por proyecto",
    mitigation: "Pedir un aumento antes de llegar a unos 80 clientes.",
  },
  {
    risk: "Cuotas de las APIs de medios compartidas",
    mitigation: "Por ejemplo, el developer token de Google Ads. Mitigación a definir.",
  },
  {
    risk: "Cliente que exige su propio GCP",
    mitigation: "La automatización recibe el proyecto destino como parámetro y crea los recursos ahí.",
  },
  {
    risk: "Costo fijo de una base por cliente",
    mitigation:
      "Cada instancia de Cloud SQL arranca en el tamaño mínimo y se agranda solo si el uso del cliente lo pide.",
  },
  {
    risk: "Desarrollo y pruebas sobre el mismo proyecto",
    mitigation: "Desarrollo y staging van en proyectos separados de producción.",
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

function Code({ children }: { children: ReactNode }) {
  return (
    <code className="rounded-full bg-brand-subtle/70 px-1.5 py-0.5 font-mono text-[0.85em] text-brand">
      {children}
    </code>
  );
}

export default function MultiClientPage() {
  return (
    <div className="space-y-20 py-16">
      <div>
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
        id="modelo"
        Icon={Squares2X2Icon}
        title="Modelo"
        intro="Una app compartida para todos los clientes y recursos propios de cada cliente creados de forma automatizada, todo en un único proyecto de GCP. La personalización por cliente se hace solo con configuración, nunca con versiones distintas del código."
      >
        <div className="grid grid-cols-4 gap-4">
          {MODEL_PROPERTIES.map((property) => (
            <div
              key={property.title}
              className="rounded-xl border border-foreground/10 bg-white/50 px-5 py-4 backdrop-blur-sm"
            >
              <p className="text-sm font-semibold tracking-tight text-foreground">
                {property.title}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-foreground/55">
                {property.description}
              </p>
            </div>
          ))}
        </div>
      </SectionBlock>

      <SectionBlock
        id="arquitectura"
        Icon={CircleStackIcon}
        title="Arquitectura"
        intro="Un plano de control compartido y un conjunto de recursos por cliente creados de forma automatizada. Los workers corren con la service account de su cliente, así que solo acceden a los datos y tokens de ese cliente."
      >
        <FlowDiagramDynamic diagramKey="architecture" />
      </SectionBlock>

      <SectionBlock
        id="alta"
        Icon={UserPlusIcon}
        title="Alta de clientes"
        intro="El alta se hace desde el panel. La creación de los recursos del cliente va a estar automatizada (utilizando, por ejemplo, Terraform). La baja usa la misma automatización para eliminarlos."
      >
        <FlowDiagramDynamic diagramKey="provisioning" />
      </SectionBlock>

      <SectionBlock
        id="tokens"
        Icon={KeyIcon}
        title="Tokens de las plataformas de medios"
        intro="Las credenciales de la plataforma son compartidas. Las de cada cliente se obtienen con OAuth desde el panel y quedan en un secreto que solo puede leer la service account de ese cliente."
      >
        <FlowDiagramDynamic diagramKey="tokens" />
      </SectionBlock>

      <SectionBlock
        id="permisos"
        Icon={ShieldCheckIcon}
        title="Permisos"
        intro="Usuarios, clientes y membresías. Cada membresía une un usuario con un cliente y un rol."
      >
        <FlowDiagramDynamic diagramKey="permissions" />
      </SectionBlock>

      <SectionBlock
        id="costos"
        Icon={BanknotesIcon}
        title="Costo por cliente"
        intro={
          <>
            Todo recurso o job lleva el label <Code>client_id</Code>, garantizado por un helper
            único y un check en CI. El panel muestra el costo directo más la parte prorrateada,
            por cliente y por mes.
          </>
        }
      >
        <FlowDiagramDynamic diagramKey="cost" />
      </SectionBlock>

      <SectionBlock
        id="riesgos"
        Icon={ExclamationTriangleIcon}
        title="Riesgos de compartir proyecto"
      >
        <div className="overflow-hidden rounded-2xl border border-foreground/10 bg-white/50 backdrop-blur-sm">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-foreground/10 text-xs uppercase tracking-wide text-foreground/45">
                <th className="w-1/3 px-5 py-3 font-bold">Riesgo</th>
                <th className="px-5 py-3 font-bold">Mitigación</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-foreground/10">
              {RISKS.map((row) => (
                <tr key={row.risk}>
                  <td className="px-5 py-3.5 align-top font-semibold text-foreground">
                    {row.risk}
                  </td>
                  <td className="px-5 py-3.5 align-top leading-relaxed text-foreground/60">
                    {row.mitigation}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionBlock>

      <SectionBlock
        id="versiones"
        Icon={RocketLaunchIcon}
        title="Versiones"
        intro="Todos los clientes están siempre en la misma versión. Cada release despliega el código una vez y actualiza los recursos y las bases de todos los clientes de forma automatizada."
      >
        <FlowDiagramDynamic diagramKey="releases" />
      </SectionBlock>

      <p className="max-w-3xl border-t border-foreground/10 pt-6 text-sm leading-relaxed text-foreground/45">
        Nota sobre pricing: el costo cloud sirve para controlar el margen, no para fijar el
        precio. Si se cobra a los clientes, conviene un fee por tier (por inversión gestionada o
        por cantidad de cuentas o plataformas) más un piso.
      </p>
    </div>
  );
}
