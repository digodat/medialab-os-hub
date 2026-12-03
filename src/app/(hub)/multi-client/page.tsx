import {
  BanknotesIcon,
  CheckIcon,
  CircleStackIcon,
  ExclamationTriangleIcon,
  KeyIcon,
  RocketLaunchIcon,
  ShieldCheckIcon,
  Squares2X2Icon,
  UserPlusIcon,
} from "@heroicons/react/24/outline";
import type { ComponentType, ReactNode, SVGProps } from "react";

import { ArchitectureTabs } from "@/components/multi-client/architecture-tabs";
import { FlowDiagramDynamic } from "@/components/multi-client/flow-diagram-dynamic";
import { SectionAnchorLink } from "@/components/multi-client/section-anchor-link";
import { SectionInfoButton } from "@/components/multi-client/section-info-button";

export const metadata = {
  title: "Diseño multicliente — Media Ledger Hub",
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
    title: "Un despliegue para todos",
    description:
      "El panel, la app y los workers se despliegan una sola vez para todos los clientes, y las migraciones corren sobre todos a la vez.",
  },
  {
    title: "Costo por cliente",
    description:
      "Exacto en el cómputo, BigQuery y storage de cada cliente; lo compartido (servicios, bases y orquestador) se prorratea.",
  },
  {
    title: "Aislamiento",
    description:
      "Tokens, datasets y archivos aislados por cliente; solo el worker de cada cliente toca sus tokens y las plataformas.",
  },
  {
    title: "Soporte bajo",
    description: "Un solo proyecto de GCP, un panel y una app compartida por todos los clientes.",
  },
];

type RolePermission = boolean | string;

const ROLE_COLUMNS = ["Admin de plataforma", "Client Manager", "Lead", "Operador", "Lectura"];

const ROLE_PERMISSIONS: { action: string; permissions: RolePermission[] }[] = [
  { action: "Dar de alta y de baja clientes", permissions: [true, false, false, false, false] },
  { action: "Asignar Client Managers", permissions: [true, false, false, false, false] },
  {
    action: "Dar acceso al cliente (lead, operador, lectura)",
    permissions: [false, true, false, false, false],
  },
  {
    action: "Configurar el cliente y conectar las cuentas de las plataformas",
    permissions: [false, true, false, false, false],
  },
  { action: "Cargar briefs y preparar campañas", permissions: [false, false, true, true, false] },
  { action: "Aprobar briefs y el envío de campañas", permissions: [false, false, true, false, false] },
  {
    action: "Ver datos y alertas",
    permissions: ["Todos los clientes", "Su cliente", "Su cliente", "Su cliente", "Su cliente"],
  },
];

function RolePermissionCell({ permission }: { permission: RolePermission }) {
  if (typeof permission === "string") {
    return <span className="text-foreground/70">{permission}</span>;
  }
  if (permission) {
    return <CheckIcon aria-label="Sí" className="mx-auto h-4 w-4 text-brand" />;
  }
  return (
    <span aria-label="No" className="text-foreground/25">
      —
    </span>
  );
}

const RISK_GROUPS: {
  category: string;
  risks: { risk: string; mitigation: string }[];
}[] = [
  {
    category: "Datos y accesos",
    risks: [
      {
        risk: "Acceso a datos de otros clientes",
        mitigation:
          "Nadie tiene roles de datos a nivel proyecto: los permisos se dan por dataset, bucket o secreto, y no hay roles básicos (Owner, Editor) en producción. Los admins de plataforma ven todos los clientes por diseño, para controlar calidad y consistencia.",
      },
      {
        risk: "La app de operación puede leer todos los datasets",
        mitigation:
          "El permiso se da dataset por dataset, nunca a nivel proyecto. Una capa única de acceso a datos exige el cliente seleccionado y valida la membresía antes de cada consulta.",
      },
      {
        risk: "Los datos operativos de todos los clientes comparten Cloud SQL",
        mitigation: "Cada fila lleva su cliente y Row Level Security filtra por el cliente seleccionado.",
      },
      {
        risk: "Un permiso mal dado a nivel proyecto expone a todos los clientes",
        mitigation:
          "Los permisos se dan solo por la automatización, con un check en CI, y una alerta avisa de cualquier cambio de permisos hecho a mano.",
      },
      {
        risk: "La baja de un cliente no borra todos sus datos",
        mitigation:
          "Además de eliminar sus recursos, la baja borra las filas del cliente en Cloud SQL y sus documentos en Firestore.",
      },
    ],
  },
  {
    category: "Capacidad",
    risks: [
      {
        risk: "Cuotas del proyecto compartidas",
        mitigation: "Colas y límites de concurrencia por cliente en el orquestador.",
      },
      {
        risk: "Un cliente que consume de más afecta a los demás",
        mitigation:
          "Cuotas de BigQuery por cuenta de servicio de cada cliente, límites de concurrencia por cliente y alertas de consumo.",
      },
      {
        risk: "Límite de 100 cuentas de servicio por proyecto",
        mitigation: "Pedir un aumento antes de llegar a unos 80 clientes.",
      },
    ],
  },
  {
    category: "Operación",
    risks: [
      {
        risk: "Un error afecta a todos los clientes a la vez",
        mitigation:
          "Desarrollo y staging van en proyectos separados de producción. Se suman despliegues graduales, migraciones probadas con backup previo y la posibilidad de pausar los workers.",
      },
    ],
  },
];

function SectionBlock({
  id,
  Icon,
  title,
  intro,
  technicalDetails,
  children,
}: {
  id: SectionId;
  Icon: HeroIcon;
  title: string;
  intro?: ReactNode;
  technicalDetails?: string[];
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
          <p className="max-w-3xl text-base leading-relaxed text-foreground/65">
            {intro}
            {technicalDetails?.length ? (
              <SectionInfoButton title={`${title}: detalles técnicos`} details={technicalDetails} />
            ) : null}
          </p>
        ) : null}
      </div>
      {children}
    </section>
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
        technicalDetails={[
          "Si un cliente exige su propio proyecto de GCP, la automatización recibe el proyecto destino como parámetro y crea los recursos ahí, sin cambiar el código.",
        ]}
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
        intro="Son dos piezas separadas: un panel donde los administradores dan de alta y configuran a cada cliente, y la aplicación donde los equipos de medios cargan los briefs y operan las campañas. Cada cliente tiene su propio espacio de datos y credenciales, y un proceso automático por cliente es el único que habla con las plataformas de medios. Todas las personas entran con su cuenta de Google de Monks."
        technicalDetails={[
          "El panel y la app de operación son dos servicios de Cloud Run separados, cada uno detrás de su propio IAP. Al panel solo entran los admins de plataforma y los Client Managers; su configuración vive en Firestore.",
          "Todo lo que toca las plataformas y los tokens pasa por el worker de cada cliente, un Cloud Run Job con la cuenta de servicio del cliente: extrae datos y envía campañas.",
          "Las alertas tienen su propio módulo: una evaluación por cliente compara lo planificado con lo que está corriendo usando modelos en Cloud Run y Vertex AI, deja las alertas en la app y las envía por Slack y Gmail.",
          "Cada acción de las personas queda en un registro de actividad en el Cloud SQL de la app. Las plataformas de medios son hoy cuatro y se pueden sumar más agregando un conector al worker.",
        ]}
      >
        <ArchitectureTabs />
      </SectionBlock>

      <SectionBlock
        id="alta"
        Icon={UserPlusIcon}
        title="Alta de clientes"
        intro="El alta la hace un admin de plataforma desde el panel. La creación de los recursos del cliente va a estar automatizada (utilizando, por ejemplo, Terraform). Al final, el admin asigna un Client Manager, que desde ahí configura el cliente. La baja usa la misma automatización para eliminar los recursos."
      >
        <FlowDiagramDynamic diagramKey="provisioning" />
      </SectionBlock>

      <SectionBlock
        id="tokens"
        Icon={KeyIcon}
        title="Tokens de las plataformas de medios"
        intro="Cada cliente tiene sus propias credenciales en cada plataforma de medios: no se comparten entre clientes. Su Client Manager las carga y conecta las cuentas desde el panel, y quedan en secretos que solo puede leer la cuenta de servicio de ese cliente."
      >
        <FlowDiagramDynamic diagramKey="tokens" />
      </SectionBlock>

      <SectionBlock
        id="permisos"
        Icon={ShieldCheckIcon}
        title="Permisos"
        intro="Hay dos niveles de administración. Los admins de plataforma, con un rol técnico y global, dan de alta clientes y les asignan un Client Manager. Cada Client Manager decide quién accede a su cliente y con qué rol. Después, en cada pedido, la app valida ese acceso antes de mostrar un dato."
      >
        <div className="space-y-3">
          <p className="text-sm font-semibold tracking-tight text-foreground/70">
            Quién da los accesos
          </p>
          <FlowDiagramDynamic diagramKey="delegation" />
        </div>
        <div className="space-y-3">
          <p className="text-sm font-semibold tracking-tight text-foreground/70">
            Cómo se valida cada pedido
          </p>
          <FlowDiagramDynamic diagramKey="accessCheck" />
        </div>
        <div className="space-y-3">
          <p className="text-sm font-semibold tracking-tight text-foreground/70">
            Qué puede hacer cada rol
          </p>
          <div className="overflow-hidden rounded-2xl border border-foreground/10 bg-white/50 backdrop-blur-sm">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-foreground/10 text-xs uppercase tracking-wide text-foreground/45">
                  <th className="w-1/3 px-5 py-3 font-bold">Acción</th>
                  {ROLE_COLUMNS.map((role) => (
                    <th key={role} className="px-3 py-3 text-center font-bold">
                      {role}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-foreground/10">
                {ROLE_PERMISSIONS.map((row) => (
                  <tr key={row.action}>
                    <td className="px-5 py-3 font-semibold text-foreground">{row.action}</td>
                    {row.permissions.map((permission, columnIndex) => (
                      <td key={ROLE_COLUMNS[columnIndex]} className="px-3 py-3 text-center">
                        <RolePermissionCell permission={permission} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </SectionBlock>

      <SectionBlock
        id="costos"
        Icon={BanknotesIcon}
        title="Costo por cliente"
        intro="El costo de cada cliente se calcula todos los días: lo que es solo suyo, más su parte de lo que se comparte. Los admins y los Client Managers lo ven en el panel y reciben un resumen por mail cada mes."
        technicalDetails={[
          "El costo cloud sirve para controlar el margen de cada cliente, no para fijar precios.",
          "Todo recurso o job de un cliente lleva su etiqueta, puesta por un helper único y controlada por un check en CI que bloquea el merge si falta.",
          "La etiqueta va en la plantilla de los Cloud Run Jobs, en cada consulta de BigQuery al lanzarla, en el dataset, en el bucket y en cada pedido a Gemini. Las etiquetas no son retroactivas.",
          "La facturación se exporta a BigQuery con la exportación detallada, que trae el costo por recurso.",
          "Si BigQuery usa capacidad reservada, el costo de las consultas se reparte por el tiempo de procesamiento de cada cliente.",
          "Lo compartido se reparte con el uso que registran la app y los modelos; lo que no tiene dueño queda como no atribuido.",
          "Cada día se concilia contra el total de la factura, y el mes se cierra unos días después de terminar.",
        ]}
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
                <th className="px-5 py-3 font-bold">Cómo lo mitigamos</th>
              </tr>
            </thead>
            {RISK_GROUPS.map((group) => (
              <tbody key={group.category} className="divide-y divide-foreground/10 border-b border-foreground/10 last:border-b-0">
                <tr className="bg-foreground/[0.03]">
                  <th
                    colSpan={2}
                    scope="colgroup"
                    className="px-5 py-2.5 text-xs font-bold uppercase tracking-wide text-foreground/70"
                  >
                    {group.category}
                  </th>
                </tr>
                {group.risks.map((row) => (
                  <tr key={row.risk}>
                    <td className="px-5 py-3.5 align-top font-semibold text-foreground">{row.risk}</td>
                    <td className="px-5 py-3.5 align-top leading-relaxed text-foreground/60">
                      {row.mitigation}
                    </td>
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
      </SectionBlock>

      <SectionBlock
        id="versiones"
        Icon={RocketLaunchIcon}
        title="Versiones"
        intro="Todos los clientes están siempre en la misma versión. Cada versión nueva se prueba primero en staging y, si pasa, llega a producción en orden: primero las bases, después los servicios compartidos y por último los jobs de cada cliente."
        technicalDetails={[
          "El paso de staging a producción es automático cuando las pruebas pasan.",
          "Las migraciones son compatibles hacia atrás, así el código anterior sigue funcionando durante el despliegue. No se revierten: se corrigen con una migración nueva.",
          "Los servicios compartidos reciben tráfico de forma gradual. Los jobs de todos los clientes pasan a la nueva imagen a la vez.",
          "Si algo falla, los servicios vuelven a su revisión anterior y los jobs a la imagen anterior.",
        ]}
      >
        <FlowDiagramDynamic diagramKey="releases" />
      </SectionBlock>
    </div>
  );
}
