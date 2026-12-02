import {
  BuildingOffice2Icon,
  ChartBarIcon,
  ClipboardDocumentListIcon,
  FunnelIcon,
  UserGroupIcon,
  UserIcon,
} from "@heroicons/react/24/outline";
import type { ComponentType, SVGProps } from "react";

import type { MultiClientDiagramKey } from "@/lib/multi-client/multi-client-diagram-keys";

export type HeroIcon = ComponentType<SVGProps<SVGSVGElement>>;

export type ClientStatus = "provisioning" | "active" | "error";

export type NodeAnchor =
  | "top"
  | "bottom"
  | "left"
  | "left-hi"
  | "left-lo"
  | "right"
  | "right-hi"
  | "right-lo";

type NodeBase = {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
};

type NodeDetail = {
  description?: string;
  details?: string[];
};

export type ServiceNodeSpec = NodeBase &
  NodeDetail & {
    kind: "service";
    title: string;
    subtitle?: string;
    logos?: string[];
    icon?: HeroIcon;
    monospaceTitle?: boolean;
  };

export type GroupNodeSpec = NodeBase & {
  kind: "group";
  title: string;
  stacked?: boolean;
};

export type StatusNodeSpec = NodeBase &
  NodeDetail & {
    kind: "status";
    status: ClientStatus;
    title: string;
  };

export type MembershipNodeSpec = NodeBase &
  NodeDetail & {
    kind: "membership";
    title: string;
    subtitle: string;
    pills: string[];
  };

export type FlowNodeSpec =
  | ServiceNodeSpec
  | GroupNodeSpec
  | StatusNodeSpec
  | MembershipNodeSpec;

export type FlowEdgeSpec = {
  id: string;
  source: string;
  from: NodeAnchor;
  target: string;
  to: NodeAnchor;
  direction?: "one-way" | "two-way";
  label?: string;
};

export type FlowDiagramSpec = {
  nodes: FlowNodeSpec[];
  edges: FlowEdgeSpec[];
};

const SERVICE_WIDTH = 210;
const SERVICE_HEIGHT = 52;
const STATUS_WIDTH = 180;
const STATUS_HEIGHT = 36;

const logo = (name: string) => `/logos/${name}.svg`;

const MEDIA_PLATFORM_LOGOS = [
  logo("google-ads"),
  logo("meta"),
  logo("tiktok"),
  logo("dv360"),
];

const CLIENT_RESOURCE_LOGOS = [
  logo("bigquery"),
  logo("cloud-storage"),
  logo("iam"),
  logo("secret-manager"),
  logo("cloud-run"),
];

const ROLE_NAMES = ["admin_plataforma", "lead_cliente", "operador", "lectura"];

function service(
  spec: Omit<ServiceNodeSpec, "kind" | "width" | "height"> &
    Partial<Pick<ServiceNodeSpec, "width" | "height">>,
): ServiceNodeSpec {
  return {
    kind: "service",
    width: SERVICE_WIDTH,
    height: SERVICE_HEIGHT,
    ...spec,
  };
}

function status(
  spec: Omit<StatusNodeSpec, "kind" | "width" | "height">,
): StatusNodeSpec {
  return {
    kind: "status",
    width: STATUS_WIDTH,
    height: STATUS_HEIGHT,
    ...spec,
  };
}

const architecture: FlowDiagramSpec = {
  nodes: [
    {
      kind: "group",
      id: "control-plane",
      x: 220,
      y: 0,
      width: 500,
      height: 420,
      title: "Plano de control · compartido",
    },
    {
      kind: "group",
      id: "client-resources",
      x: 800,
      y: 0,
      width: 500,
      height: 420,
      title: "Recursos por cliente · automatizados",
      stacked: true,
    },
    service({
      id: "teams",
      x: 0,
      y: 60,
      width: 180,
      icon: UserGroupIcon,
      title: "Equipos de Monks",
      subtitle: "Uno o varios clientes",
      description:
        "Los equipos internos usan la misma app. Cada equipo trabaja para uno o varios clientes y solo ve los clientes de sus membresías.",
    }),
    service({
      id: "login",
      x: 250,
      y: 60,
      logos: [logo("identity-aware-proxy")],
      title: "Login de Google / IAP",
      subtitle: "Cuentas de Monks",
      description:
        "La entrada a la app es con login de Google o Identity-Aware Proxy. No hay usuarios ni contraseñas propias.",
    }),
    service({
      id: "web-app",
      x: 250,
      y: 170,
      logos: [logo("cloud-run")],
      title: "Web app + API",
      subtitle: "Cloud Run · panel admin",
      description:
        "Una sola web app y API para todos los clientes. El panel admin es una sección de la misma app.",
      details: [
        "Da de alta clientes y dispara el provisioner.",
        "Conecta las cuentas de las plataformas de medios por OAuth.",
        "Muestra el costo por cliente y por mes.",
      ],
    }),
    service({
      id: "database",
      x: 250,
      y: 320,
      logos: [logo("cloud-sql")],
      title: "Cloud SQL",
      subtitle: "Clientes, membresías, uso",
      description:
        "Base compartida del plano de control. Guarda clientes, usuarios, membresías, configuración, ejecuciones y uso.",
    }),
    service({
      id: "provisioner",
      x: 490,
      y: 60,
      logos: [logo("cloud-build")],
      title: "Provisioner",
      subtitle: "Automatización de recursos",
      description: "Crea de forma automatizada los recursos de cada cliente.",
      details: [
        "Usa una SA separada de la app, porque puede crear SAs y asignar permisos.",
        "La app solo dispara el pipeline.",
      ],
    }),
    service({
      id: "orchestrator",
      x: 490,
      y: 250,
      logos: [logo("cloud-scheduler"), logo("workflows")],
      title: "Orquestador",
      subtitle: "Scheduler + Tasks / Workflows",
      description:
        "Programa y encola las ejecuciones de cada cliente según la configuración guardada en Cloud SQL.",
    }),
    service({
      id: "client-sa",
      x: 830,
      y: 60,
      width: 200,
      logos: [logo("iam")],
      title: "sa-client-<id>",
      subtitle: "Service account",
      monospaceTitle: true,
      description:
        "Identidad del cliente. Solo tiene permisos sobre el dataset, el bucket y los secretos de ese cliente.",
    }),
    service({
      id: "client-worker",
      x: 830,
      y: 250,
      width: 200,
      logos: [logo("cloud-run")],
      title: "worker-client-<id>",
      subtitle: "Cloud Run Job",
      monospaceTitle: true,
      description:
        "Un job por cliente, todos con la misma imagen. Corre con la SA de su cliente, así que solo accede a sus datos y tokens.",
      details: [
        "Hay uno por cliente para atribuir el costo con el label client_id.",
      ],
    }),
    service({
      id: "client-dataset",
      x: 1070,
      y: 60,
      logos: [logo("bigquery")],
      title: "client_<id>",
      subtitle: "Dataset de BigQuery",
      monospaceTitle: true,
      description: "Dataset de BigQuery con los datos de un solo cliente.",
    }),
    service({
      id: "client-bucket",
      x: 1070,
      y: 170,
      logos: [logo("cloud-storage")],
      title: "<proyecto>-client-<id>",
      subtitle: "Bucket con label client_id",
      monospaceTitle: true,
      description:
        "Bucket de Cloud Storage del cliente. Lleva el label client_id para atribuir el costo.",
    }),
    service({
      id: "client-secrets",
      x: 1070,
      y: 280,
      logos: [logo("secret-manager")],
      title: "client-<id>-<plataforma>",
      subtitle: "Secret Manager",
      monospaceTitle: true,
      description:
        "Un secreto por plataforma con el refresh token del cliente. Solo lo puede leer la SA de ese cliente.",
    }),
    service({
      id: "media-platforms",
      x: 830,
      y: 490,
      width: 200,
      logos: MEDIA_PLATFORM_LOGOS,
      title: "Plataformas de medios",
      description:
        "APIs de las plataformas de medios que consume el worker con los tokens del cliente.",
    }),
  ],
  edges: [
    { id: "teams-login", source: "teams", from: "right", target: "login", to: "left" },
    { id: "login-app", source: "login", from: "bottom", target: "web-app", to: "top" },
    {
      id: "app-database",
      source: "web-app",
      from: "bottom",
      target: "database",
      to: "top",
      direction: "two-way",
    },
    {
      id: "app-provisioner",
      source: "web-app",
      from: "right-hi",
      target: "provisioner",
      to: "left",
      label: "dispara",
    },
    {
      id: "database-orchestrator",
      source: "database",
      from: "right",
      target: "orchestrator",
      to: "bottom",
      label: "configuración",
    },
    {
      id: "provisioner-resources",
      source: "provisioner",
      from: "right",
      target: "client-resources",
      to: "left",
      label: "crea recursos",
    },
    {
      id: "orchestrator-worker",
      source: "orchestrator",
      from: "right",
      target: "client-worker",
      to: "left",
      label: "ejecuta",
    },
    {
      id: "worker-sa",
      source: "client-worker",
      from: "top",
      target: "client-sa",
      to: "bottom",
      label: "corre con",
    },
    { id: "sa-dataset", source: "client-sa", from: "right", target: "client-dataset", to: "left" },
    { id: "sa-bucket", source: "client-sa", from: "right-lo", target: "client-bucket", to: "left" },
    { id: "sa-secrets", source: "client-sa", from: "right-lo", target: "client-secrets", to: "left" },
    {
      id: "worker-platforms",
      source: "client-worker",
      from: "bottom",
      target: "media-platforms",
      to: "top",
      direction: "two-way",
    },
  ],
};

const provisioning: FlowDiagramSpec = {
  nodes: [
    service({
      id: "admin",
      x: 0,
      y: 100,
      width: 180,
      icon: UserIcon,
      title: "Admin de plataforma",
      subtitle: "Crea el cliente",
      description: "Un admin crea el cliente desde el panel.",
    }),
    service({
      id: "admin-panel",
      x: 240,
      y: 100,
      width: 200,
      logos: [logo("cloud-run")],
      title: "Panel admin",
      subtitle: "Cliente en provisioning",
      description:
        "El cliente se guarda en Cloud SQL en estado provisioning y la app encola el pedido de alta.",
    }),
    service({
      id: "request-queue",
      x: 500,
      y: 100,
      width: 200,
      logos: [logo("cloud-tasks")],
      title: "Pedido encolado",
      subtitle: "id, región, tier",
      description:
        "El pedido lleva parámetros cerrados: id, región y tier. No acepta configuración libre.",
    }),
    service({
      id: "provisioner",
      x: 760,
      y: 100,
      width: 220,
      logos: [logo("cloud-build"), logo("terraform")],
      title: "Provisioner",
      subtitle: "Crea los recursos del cliente",
      description:
        "Crea de forma automatizada los recursos del cliente (utilizando, por ejemplo, Terraform). Se puede reintentar sin duplicar nada.",
      details: [
        "Su SA puede crear SAs y asignar permisos; por eso está separada de la SA de la app.",
        "Fase inicial: el panel abre un pedido de cambio en el repositorio y la creación corre cuando se aprueba. Después se automatiza del todo.",
        "La baja de un cliente usa la misma automatización para eliminar sus recursos.",
      ],
    }),
    service({
      id: "client-resources",
      x: 1040,
      y: 100,
      width: 230,
      logos: CLIENT_RESOURCE_LOGOS,
      title: "Recursos del cliente",
      description:
        "Dataset, bucket, service account, secretos y Cloud Run Job del cliente, todos en el mismo proyecto de GCP.",
    }),
    service({
      id: "resources-registry",
      x: 760,
      y: 240,
      width: 220,
      logos: [logo("cloud-storage")],
      title: "Registro de recursos",
      subtitle: "GCS · separado por cliente",
      description:
        "La automatización guarda qué creó para cada cliente en un bucket de GCS, separado por cliente, así cada alta solo toca los recursos de ese cliente.",
    }),
    service({
      id: "provisioning-outputs",
      x: 1040,
      y: 240,
      width: 230,
      logos: [logo("cloud-sql")],
      title: "Resultado en Cloud SQL",
      subtitle: "Nombres de los recursos creados",
      description:
        "Los datos de los recursos creados se guardan en la base y el cliente pasa a active.",
    }),
    status({
      id: "status-provisioning",
      x: 250,
      y: 250,
      status: "provisioning",
      title: "provisioning",
      description: "Estado inicial del cliente mientras corre el provisioner.",
    }),
    status({
      id: "status-error",
      x: 510,
      y: 250,
      status: "error",
      title: "error",
      description:
        "Si la creación falla, el cliente queda en error y se puede reintentar desde el panel.",
    }),
    status({
      id: "status-active",
      x: 1065,
      y: 370,
      status: "active",
      title: "active",
      description: "El cliente tiene sus recursos creados y ya puede operar.",
    }),
  ],
  edges: [
    { id: "admin-panel", source: "admin", from: "right", target: "admin-panel", to: "left" },
    { id: "panel-queue", source: "admin-panel", from: "right", target: "request-queue", to: "left" },
    { id: "queue-provisioner", source: "request-queue", from: "right", target: "provisioner", to: "left" },
    {
      id: "provisioner-resources",
      source: "provisioner",
      from: "right",
      target: "client-resources",
      to: "left",
      label: "crea",
    },
    {
      id: "provisioner-state",
      source: "provisioner",
      from: "bottom",
      target: "resources-registry",
      to: "top",
      direction: "two-way",
    },
    {
      id: "provisioner-outputs",
      source: "provisioner",
      from: "right-lo",
      target: "provisioning-outputs",
      to: "left",
      label: "resultado",
    },
    {
      id: "outputs-active",
      source: "provisioning-outputs",
      from: "bottom",
      target: "status-active",
      to: "top",
    },
    {
      id: "panel-provisioning",
      source: "admin-panel",
      from: "bottom",
      target: "status-provisioning",
      to: "top",
    },
    {
      id: "provisioner-error",
      source: "provisioner",
      from: "left-lo",
      target: "status-error",
      to: "right",
      label: "falla",
    },
    {
      id: "error-retry",
      source: "status-error",
      from: "top",
      target: "request-queue",
      to: "bottom",
      label: "reintento",
    },
  ],
};

const tokens: FlowDiagramSpec = {
  nodes: [
    service({
      id: "token-check-job",
      x: 0,
      y: 0,
      logos: [logo("cloud-scheduler")],
      title: "Job diario",
      subtitle: "Tokens vencidos o revocados",
      description:
        "Revisa todos los días el estado de los tokens y avisa en el panel cuando uno vence o se revoca.",
    }),
    service({
      id: "connection-metadata",
      x: 270,
      y: 0,
      logos: [logo("cloud-sql")],
      title: "Metadata de conexiones",
      subtitle: "Cloud SQL",
      description: "En la base solo se guarda metadata, nunca el token.",
      details: [
        "Cuentas conectadas.",
        "Quién las conectó y cuándo.",
        "Estado del token.",
      ],
    }),
    service({
      id: "client-user",
      x: 0,
      y: 140,
      icon: UserIcon,
      title: "Usuario con membresía",
      subtitle: "Equipo de Monks",
      description: "Una persona del equipo con membresía en el cliente inicia la conexión desde el panel.",
    }),
    service({
      id: "connect-panel",
      x: 270,
      y: 140,
      logos: [logo("cloud-run")],
      title: "Panel",
      subtitle: "Conectar Google Ads",
      description:
        "El panel inicia el flujo OAuth con la plataforma y recibe el refresh token del cliente.",
    }),
    service({
      id: "media-platforms",
      x: 580,
      y: 140,
      logos: MEDIA_PLATFORM_LOGOS,
      title: "Plataformas de medios",
      subtitle: "OAuth y APIs",
      description:
        "El usuario autoriza el acceso en la plataforma. Después, el worker usa esas credenciales para llamar a las APIs.",
    }),
    service({
      id: "client-secret",
      x: 270,
      y: 280,
      logos: [logo("secret-manager")],
      title: "client-<id>-<plataforma>",
      subtitle: "Refresh token del cliente",
      monospaceTitle: true,
      description:
        "El refresh token se guarda en el secreto del cliente. Solo lo puede leer la SA de ese cliente.",
    }),
    service({
      id: "client-worker",
      x: 580,
      y: 280,
      logos: [logo("cloud-run")],
      title: "worker-client-<id>",
      subtitle: "Corre con sa-client-<id>",
      monospaceTitle: true,
      description:
        "El worker combina las credenciales de la plataforma con el token del cliente para operar sus cuentas.",
    }),
    service({
      id: "platform-credentials",
      x: 580,
      y: 420,
      logos: [logo("secret-manager")],
      title: "Credenciales de plataforma",
      subtitle: "Secretos compartidos",
      description:
        "Credenciales de Monks ante cada plataforma, compartidas por todos los clientes.",
      details: ["Developer token de Google Ads.", "App de Meta."],
    }),
  ],
  edges: [
    {
      id: "job-metadata",
      source: "token-check-job",
      from: "right",
      target: "connection-metadata",
      to: "left",
      label: "estado",
    },
    {
      id: "panel-metadata",
      source: "connect-panel",
      from: "top",
      target: "connection-metadata",
      to: "bottom",
      label: "metadata",
    },
    { id: "user-panel", source: "client-user", from: "right", target: "connect-panel", to: "left" },
    {
      id: "panel-oauth",
      source: "connect-panel",
      from: "right",
      target: "media-platforms",
      to: "left",
      direction: "two-way",
      label: "OAuth",
    },
    {
      id: "panel-secret",
      source: "connect-panel",
      from: "bottom",
      target: "client-secret",
      to: "top",
      label: "refresh token",
    },
    {
      id: "secret-worker",
      source: "client-secret",
      from: "right",
      target: "client-worker",
      to: "left",
      label: "solo su SA",
    },
    {
      id: "credentials-worker",
      source: "platform-credentials",
      from: "top",
      target: "client-worker",
      to: "bottom",
    },
    {
      id: "worker-platforms",
      source: "client-worker",
      from: "top",
      target: "media-platforms",
      to: "bottom",
      label: "APIs",
    },
  ],
};

const permissions: FlowDiagramSpec = {
  nodes: [
    service({
      id: "user",
      x: 0,
      y: 20,
      width: 200,
      icon: UserIcon,
      title: "Usuario",
      subtitle: "Cuenta de Google",
      description: "Cada persona entra con su cuenta de Google de Monks.",
    }),
    service({
      id: "google-group",
      x: 0,
      y: 140,
      width: 200,
      logos: [logo("google")],
      title: "Grupo de Google",
      subtitle: "equipo-cliente-x@",
      description:
        "Las membresías se pueden mapear a grupos de Google, así el alta y la baja de personas se manejan en el grupo.",
    }),
    {
      kind: "membership",
      id: "membership",
      x: 280,
      y: 30,
      width: 300,
      height: 140,
      title: "Membresía",
      subtitle: "usuario · cliente · rol",
      pills: ROLE_NAMES,
      description:
        "Une un usuario con un cliente y un rol. Un usuario puede tener membresías en varios clientes.",
    },
    service({
      id: "client",
      x: 660,
      y: 40,
      width: 200,
      icon: BuildingOffice2Icon,
      title: "Cliente",
      subtitle: "Uno o varios por equipo",
      description: "Cliente de Monks dado de alta en la plataforma.",
    }),
    service({
      id: "client-filter",
      x: 280,
      y: 260,
      width: 300,
      icon: FunnelIcon,
      title: "Filtro por cliente",
      subtitle: "Middleware único o RLS de Postgres",
      description:
        "Toda consulta se filtra por los clientes del usuario, en un middleware único o con Row Level Security de Postgres.",
    }),
    service({
      id: "audit-log",
      x: 660,
      y: 260,
      width: 200,
      icon: ClipboardDocumentListIcon,
      title: "Audit log",
      subtitle: "Permisos, tokens, configuración",
      description:
        "Registra los cambios de permisos, de tokens y de configuración: quién, qué y cuándo.",
    }),
  ],
  edges: [
    { id: "user-membership", source: "user", from: "right", target: "membership", to: "left-hi" },
    { id: "group-membership", source: "google-group", from: "right", target: "membership", to: "left-lo" },
    { id: "membership-client", source: "membership", from: "right-hi", target: "client", to: "left" },
    {
      id: "membership-filter",
      source: "membership",
      from: "bottom",
      target: "client-filter",
      to: "top",
      label: "define",
    },
    {
      id: "membership-audit",
      source: "membership",
      from: "right-lo",
      target: "audit-log",
      to: "top",
      label: "cambios",
    },
  ],
};

const cost: FlowDiagramSpec = {
  nodes: [
    service({
      id: "worker-cost",
      x: 0,
      y: 0,
      width: 230,
      logos: [logo("cloud-run")],
      title: "Cloud Run Job del cliente",
      subtitle: "label client_id",
      description:
        "El job de cada cliente lleva el label client_id y el billing export agrupa su costo.",
    }),
    service({
      id: "bigquery-cost",
      x: 0,
      y: 100,
      width: 230,
      logos: [logo("bigquery")],
      title: "Jobs de BigQuery",
      subtitle: "label client_id",
      description:
        "Los jobs llevan el label client_id. Se miden con el billing export y con INFORMATION_SCHEMA.JOBS.",
      details: ["Con reservas de slots, se prorratea por total_slot_ms."],
    }),
    service({
      id: "storage-cost",
      x: 0,
      y: 200,
      width: 230,
      logos: [logo("cloud-storage")],
      title: "Storage",
      subtitle: "Dataset y bucket del cliente",
      description:
        "INFORMATION_SCHEMA.TABLE_STORAGE por dataset, y buckets con label client_id.",
    }),
    service({
      id: "llm-cost",
      x: 0,
      y: 300,
      width: 230,
      logos: [logo("vertex-ai")],
      title: "LLMs",
      subtitle: "Labels o tabla de uso",
      description:
        "Labels en Vertex AI, o tokens registrados en una tabla de uso propia.",
    }),
    service({
      id: "shared-cost",
      x: 0,
      y: 400,
      width: 230,
      logos: [logo("cloud-run"), logo("cloud-sql"), logo("cloud-scheduler")],
      title: "Compartido",
      subtitle: "App, Cloud SQL, orquestador",
      description:
        "El costo fijo del plano de control se prorratea entre los clientes según la tabla de uso.",
    }),
    service({
      id: "billing-export",
      x: 340,
      y: 50,
      width: 230,
      logos: [logo("billing")],
      title: "Billing export",
      subtitle: "Agrupado por client_id",
      description: "Export de facturación a BigQuery, agrupado por el label client_id.",
    }),
    service({
      id: "information-schema",
      x: 340,
      y: 200,
      width: 230,
      logos: [logo("bigquery")],
      title: "INFORMATION_SCHEMA",
      subtitle: "JOBS y TABLE_STORAGE",
      monospaceTitle: true,
      description: "Vistas de BigQuery con el uso de slots y el storage por dataset.",
    }),
    service({
      id: "usage-table",
      x: 340,
      y: 350,
      width: 230,
      logos: [logo("cloud-sql")],
      title: "Tabla de uso",
      subtitle: "Ejecuciones y tokens de LLM",
      description:
        "Tabla propia con el uso de cada cliente. Sirve para el costo de LLMs y para prorratear lo compartido.",
    }),
    service({
      id: "cost-panel",
      x: 680,
      y: 200,
      width: 230,
      icon: ChartBarIcon,
      title: "Costo por cliente y mes",
      subtitle: "Directo + prorrateado",
      description:
        "El panel muestra, por cliente y por mes, el costo directo más la parte prorrateada de lo compartido.",
    }),
  ],
  edges: [
    { id: "worker-billing", source: "worker-cost", from: "right", target: "billing-export", to: "left-hi" },
    { id: "bigquery-billing", source: "bigquery-cost", from: "right", target: "billing-export", to: "left-lo" },
    { id: "bigquery-schema", source: "bigquery-cost", from: "right-lo", target: "information-schema", to: "left-hi" },
    { id: "storage-schema", source: "storage-cost", from: "right", target: "information-schema", to: "left-lo" },
    { id: "llm-usage", source: "llm-cost", from: "right", target: "usage-table", to: "left-hi" },
    {
      id: "shared-usage",
      source: "shared-cost",
      from: "right",
      target: "usage-table",
      to: "left-lo",
      label: "prorrateo",
    },
    { id: "billing-panel", source: "billing-export", from: "right", target: "cost-panel", to: "left-hi" },
    { id: "schema-panel", source: "information-schema", from: "right", target: "cost-panel", to: "left" },
    { id: "usage-panel", source: "usage-table", from: "right", target: "cost-panel", to: "left-lo" },
  ],
};

const releases: FlowDiagramSpec = {
  nodes: [
    service({
      id: "release",
      x: 0,
      y: 120,
      width: 200,
      logos: [logo("cloud-build")],
      title: "Release",
      subtitle: "CI en cada versión",
      description: "Cada release dispara tres pasos, siempre sobre todos los clientes.",
    }),
    service({
      id: "app-deploy",
      x: 300,
      y: 0,
      width: 250,
      logos: [logo("cloud-run")],
      title: "App y workers",
      subtitle: "Una imagen, un deploy",
      description:
        "El código de la app y de los workers se despliega una sola vez para todos los clientes.",
    }),
    service({
      id: "resources-update",
      x: 300,
      y: 120,
      width: 250,
      logos: [logo("cloud-build")],
      title: "Recursos de los clientes",
      subtitle: "Actualización automatizada",
      description:
        "En cada release se actualizan de forma automatizada los recursos de todos los clientes.",
    }),
    service({
      id: "dataset-migrations",
      x: 300,
      y: 240,
      width: 250,
      logos: [logo("bigquery")],
      title: "Migraciones de datasets",
      subtitle: "Job idempotente",
      description:
        "Un job idempotente recorre los datasets de todos los clientes y aplica las migraciones pendientes.",
    }),
    service({
      id: "all-clients",
      x: 650,
      y: 120,
      width: 230,
      icon: BuildingOffice2Icon,
      title: "Todos los clientes",
      subtitle: "client_a · client_b · … client_n",
      description: "Todos los clientes quedan siempre en la misma versión.",
    }),
  ],
  edges: [
    { id: "release-app", source: "release", from: "right-hi", target: "app-deploy", to: "left" },
    { id: "release-module", source: "release", from: "right", target: "resources-update", to: "left" },
    { id: "release-migrations", source: "release", from: "right-lo", target: "dataset-migrations", to: "left" },
    { id: "app-clients", source: "app-deploy", from: "right", target: "all-clients", to: "left-hi" },
    { id: "module-clients", source: "resources-update", from: "right", target: "all-clients", to: "left" },
    { id: "migrations-clients", source: "dataset-migrations", from: "right", target: "all-clients", to: "left-lo" },
  ],
};

export const MULTI_CLIENT_DIAGRAMS: Record<MultiClientDiagramKey, FlowDiagramSpec> = {
  architecture,
  provisioning,
  tokens,
  permissions,
  cost,
  releases,
};
