import {
  ArrowPathIcon,
  ArrowUturnLeftIcon,
  BellAlertIcon,
  BuildingOffice2Icon,
  ChartBarIcon,
  CircleStackIcon,
  ClipboardDocumentListIcon,
  Cog6ToothIcon,
  CursorArrowRaysIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon,
  GlobeAltIcon,
  NoSymbolIcon,
  ServerStackIcon,
  ShieldCheckIcon,
  Squares2X2Icon,
  UserGroupIcon,
  UserIcon,
  UserPlusIcon,
} from "@heroicons/react/24/outline";
import type { ComponentType, SVGProps } from "react";

import type { MultiClientDiagramKey } from "@/lib/multi-client/multi-client-diagram-keys";

export type HeroIcon = ComponentType<SVGProps<SVGSVGElement>>;

export type ClientStatus = "provisioning" | "active" | "error";

export type RoleTone = "admin" | "client-manager" | "team";


export type NodeAnchor =
  | "top"
  | "top-left"
  | "top-right"
  | "bottom"
  | "bottom-left"
  | "bottom-right"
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
    roleTone?: RoleTone;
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

export type DecisionNodeSpec = NodeBase &
  NodeDetail & {
    kind: "decision";
    title: string;
  };

export type FlowNodeSpec =
  | ServiceNodeSpec
  | GroupNodeSpec
  | StatusNodeSpec
  | MembershipNodeSpec
  | DecisionNodeSpec;

export type FlowEdgeSpec = {
  id: string;
  source: string;
  from: NodeAnchor;
  target: string;
  to: NodeAnchor;
  direction?: "one-way" | "two-way";
  label?: string;
  stepPosition?: number;
};

export type FlowDiagramSpec = {
  nodes: FlowNodeSpec[];
  edges: FlowEdgeSpec[];
  zoomable?: boolean;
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


const OPERATION_ROLE_NAMES = ["Lead", "Operador", "Lectura"];

const ACTOR_HEIGHT = 64;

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
  zoomable: true,
  nodes: [
    {
      kind: "group",
      id: "control-plane",
      x: 470,
      y: 0,
      width: 550,
      height: 390,
      title: "Plano de control · admins y Client Managers",
    },
    {
      kind: "group",
      id: "operation-group",
      x: 470,
      y: 440,
      width: 550,
      height: 340,
      title: "App Media Ledger · equipos",
    },
    {
      kind: "group",
      id: "client-resources",
      x: 1080,
      y: 0,
      width: 500,
      height: 420,
      title: "Recursos por cliente · automatizados",
      stacked: true,
    },
    {
      kind: "group",
      id: "alert-module",
      x: 1080,
      y: 560,
      width: 500,
      height: 230,
      title: "Módulo de alertas",
    },
    service({
      id: "login-panel",
      x: 250,
      y: 110,
      width: 190,
      logos: [logo("identity-aware-proxy")],
      title: "Login de Google",
      subtitle: "IAP · plano de control",
      description:
        "Identity-Aware Proxy del panel. Valida la cuenta de Google de Monks antes de que el pedido llegue al plano de control y deja pasar solo a los admins de plataforma y a los Client Managers.",
      details: [
        "Es un acceso separado del de la app: los equipos no pueden entrar al panel.",
        "No hay usuarios ni contraseñas propias: la identidad la da Google Workspace.",
        "Lo que puede hacer cada persona dentro del panel lo define su rol.",
      ],
    }),
    service({
      id: "login-app",
      x: 250,
      y: 500,
      width: 190,
      logos: [logo("identity-aware-proxy")],
      title: "Login de Google",
      subtitle: "IAP · app de operación",
      description:
        "Identity-Aware Proxy de la app de operación. Valida la cuenta de Google de Monks antes de que el pedido llegue a la app y deja pasar solo a las cuentas autorizadas de los equipos.",
      details: [
        "Es un acceso separado del del panel, con su propia política.",
        "El acceso a cada cliente se valida después, con las membresías de Firestore.",
      ],
    }),
    service({
      id: "admins",
      x: 0,
      y: 44,
      height: ACTOR_HEIGHT,
      icon: UserIcon,
      title: "Admins de plataforma",
      subtitle: "Perfil técnico",
      roleTone: "admin",
      description:
        "Rol técnico, de desarrollo. Despliegan clientes nuevos desde el plano de control y asignan un Client Manager a cada cliente.",
    }),
    service({
      id: "client-managers",
      x: 0,
      y: 174,
      height: ACTOR_HEIGHT,
      icon: UserIcon,
      title: "Client Managers",
      subtitle: "Asignados por cliente",
      roleTone: "client-manager",
      description:
        "Configuran el cliente ya desplegado: quién tiene acceso, la configuración general, los canales de alerta y la conexión de las cuentas de las plataformas de medios.",
    }),
    service({
      id: "teams",
      x: 0,
      y: 494,
      height: ACTOR_HEIGHT,
      icon: UserGroupIcon,
      title: "Equipos de Monks",
      subtitle: "Lead, operador o lectura",
      roleTone: "team",
      description:
        "Los equipos internos entran directo a la app Media Ledger, eligen el cliente para el que van a operar y solo ven sus datos. No acceden al plano de control.",
    }),
    service({
      id: "client-provisioning",
      x: 500,
      y: 50,
      width: 230,
      logos: [logo("cloud-run")],
      title: "Alta y baja de clientes",
      subtitle: "Panel · solo admins",
      description:
        "Sección del panel donde los admins despliegan clientes nuevos y les asignan un Client Manager.",
      details: [
        "También muestra los costos de todos los clientes, actualizados al día.",
        "Servicio de Cloud Run propio del plano de control, separado de la app de los equipos.",
        "Solo entran cuentas de Google de Monks, validadas por IAP.",
      ],
    }),
    service({
      id: "client-settings",
      x: 500,
      y: 180,
      width: 230,
      logos: [logo("cloud-run")],
      title: "Configuración del cliente",
      subtitle: "Panel · Client Managers",
      description: "Sección del panel donde cada Client Manager configura su cliente.",
      details: [
        "Quién tiene acceso al cliente y con qué rol.",
        "Configuración general y canales de alerta (Slack y Gmail).",
        "Conexión de las cuentas de las plataformas por OAuth.",
        "Costos de su cliente, actualizados al día.",
      ],
    }),
    service({
      id: "control-config",
      x: 500,
      y: 300,
      width: 230,
      logos: [logo("firestore")],
      title: "Firestore",
      subtitle: "Clientes y configuración",
      description:
        "Base del plano de control. Solo guarda configuración, así que alcanza con Firestore: sin instancia encendida y con costo fijo casi nulo.",
      details: [
        "Clientes y estado del alta.",
        "Configuración de cada cliente y sus canales de alerta.",
        "Membresías y asignación de Client Managers.",
        "Metadata de los tokens y audit log de los cambios de permisos y de configuración.",
        "Escriben el panel y el provisioner; la app y el orquestador solo leen.",
      ],
    }),
    service({
      id: "provisioner",
      x: 790,
      y: 50,
      width: 220,
      logos: [logo("cloud-build")],
      title: "Provisioner",
      subtitle: "Automatización de recursos",
      description: "Crea de forma automatizada los recursos de cada cliente.",
      details: [
        "Da a la app de operación permiso de lectura sobre el dataset del cliente nuevo, nunca a nivel proyecto.",
        "Usa una cuenta de servicio separada de la app, porque puede crear cuentas de servicio y asignar permisos.",
        "El panel solo dispara el pipeline.",
      ],
    }),
    service({
      id: "orchestrator",
      x: 790,
      y: 300,
      width: 200,
      logos: [logo("cloud-scheduler"), logo("cloud-tasks")],
      title: "Orquestador",
      subtitle: "Scheduler y Tasks",
      description:
        "Dispara el worker de cada cliente: por calendario, según la configuración guardada en Firestore, y cuando la app encola una acción.",
      details: [
        "Ejemplos de acciones: enviar una campaña o refrescar los datos de un cliente.",
        "Limita la concurrencia por cliente para repartir las cuotas compartidas.",
      ],
    }),
    service({
      id: "operation-app",
      x: 500,
      y: 500,
      width: 230,
      logos: [logo("cloud-run")],
      title: "App de operación",
      subtitle: "Cloud Run · compartida",
      description:
        "La app que usan los equipos para operar. Es un servicio separado del panel y compartido por todos los clientes. Al elegir un cliente, toma los datos de su dataset.",
      details: [
        "Tiene permiso de lectura sobre todos los datasets, pero una capa única de acceso a datos exige el cliente seleccionado y valida la membresía antes de cada consulta.",
        "No lee tokens ni llama a las plataformas: encola acciones para que las ejecute el worker del cliente.",
        "Lee la configuración y las membresías de Firestore, sin poder modificarlas.",
        "Solo entran cuentas de Google de Monks, validadas por IAP.",
      ],
    }),
    service({
      id: "brief-module",
      x: 500,
      y: 610,
      width: 240,
      icon: DocumentTextIcon,
      title: "Módulo de briefs",
      subtitle: "Carga de briefs a implementar",
      description:
        "Módulo propio de la app donde los equipos cargan los briefs a implementar. Reemplaza la dependencia del OSS de cada cliente.",
    }),
    service({
      id: "app-database",
      x: 790,
      y: 630,
      width: 210,
      logos: [logo("cloud-sql")],
      title: "Datos operativos",
      subtitle: "Briefs, campañas, alertas",
      description:
        "Base de la app Media Ledger con el estado operativo que la app lee y escribe al instante. Es compartida y separa los datos por cliente.",
      details: [
        "Briefs cargados y sus documentos procesados, que se usan para implementar las campañas.",
        "Campañas en curso y su configuración de envío.",
        "Alertas y su estado.",
        "Ejecuciones de los workers.",
        "El registro de actividad de las personas, que tiene su propio nodo.",
      ],
    }),
    service({
      id: "activity-log",
      x: 790,
      y: 710,
      width: 210,
      icon: ClipboardDocumentListIcon,
      title: "Registro de actividad",
      subtitle: "Quién hizo qué y cuándo",
      description:
        "Cada brief cargado, campaña enviada o cambio hecho en la app queda registrado con su autor, el cliente y la fecha. Se guarda en el Cloud SQL de la app y no se puede editar desde la interfaz.",
      details: [
        "Lo escribe la app de operación en cada acción de una persona; los workers suman sus ejecuciones.",
        "Los equipos y los Client Managers lo consultan para su cliente; los admins, para todos.",
        "Los cambios de permisos y de configuración del plano de control van aparte, en el audit log de Firestore.",
      ],
    }),
    service({
      id: "client-sa",
      x: 1110,
      y: 150,
      width: 200,
      logos: [logo("iam")],
      title: "Cuenta de servicio",
      subtitle: "Identidad del cliente",
      description:
        "Identidad del cliente. Es la única que puede leer los tokens del cliente y escribir en su dataset y su bucket.",
    }),
    service({
      id: "client-worker",
      x: 1110,
      y: 320,
      width: 200,
      logos: [logo("cloud-run")],
      title: "Worker del cliente",
      subtitle: "Cloud Run Job",
      description:
        "Es lo único que toca las plataformas y los tokens del cliente. Corre con la cuenta de servicio de su cliente.",
      details: [
        "Extrae los datos de performance de las plataformas.",
        "Envía las campañas que encola la app.",
        "Registra sus ejecuciones en el Cloud SQL de la app.",
        "Hay uno por cliente, con la misma imagen, para atribuir el costo con la etiqueta del cliente.",
      ],
    }),
    service({
      id: "client-dataset",
      x: 1350,
      y: 50,
      width: 220,
      logos: [logo("bigquery")],
      title: "Performance e historial",
      subtitle: "BigQuery · métricas y series",
      description:
        "Dataset de BigQuery con los datos de análisis de un solo cliente: volumen e historia. Escribe solo el worker del cliente; la app lo lee cuando el usuario elige ese cliente.",
      details: [
        "Métricas de performance que los workers extraen de las plataformas, por día y por campaña, grupo y anuncio.",
        "Datos crudos de cada extracción, para reprocesar o auditar.",
        "Series históricas para comparar contra el plan, detectar desvíos y alimentar los análisis con LLM.",
      ],
    }),
    service({
      id: "client-bucket",
      x: 1350,
      y: 150,
      logos: [logo("cloud-storage")],
      title: "Archivos del cliente",
      subtitle: "Bucket de Cloud Storage",
      description:
        "Bucket de Cloud Storage del cliente. Lleva la etiqueta del cliente para atribuir el costo.",
    }),
    service({
      id: "client-secrets",
      x: 1350,
      y: 250,
      logos: [logo("secret-manager")],
      title: "Tokens del cliente",
      subtitle: "Secret Manager",
      description:
        "Las credenciales de cada plataforma del cliente y sus refresh tokens. Solo los puede leer la cuenta de servicio de ese cliente.",
    }),
    service({
      id: "media-platforms",
      x: 1640,
      y: 300,
      width: 200,
      height: 84,
      logos: MEDIA_PLATFORM_LOGOS,
      title: "Plataformas de medios",
      subtitle: "Y más por sumar",
      description:
        "APIs de las plataformas de medios. Solo las llama el worker, con los tokens del cliente: para extraer datos y para enviar campañas. Hoy son Google Ads, Meta, TikTok y DV360, y se pueden agregar más.",
      details: [
        "Sumar una plataforma nueva es agregar su conector al worker, con sus credenciales por cliente en Secret Manager.",
        "El panel, la app, los permisos y el costo por cliente no cambian.",
      ],
    }),
    service({
      id: "alert-evaluation",
      x: 1110,
      y: 620,
      width: 210,
      logos: [logo("cloud-run")],
      title: "Evaluación de alertas",
      subtitle: "Job por cliente",
      description:
        "Compara las campañas planificadas con las que están corriendo y detecta desvíos. Hay una por cliente y corre con la cuenta de servicio de ese cliente.",
      details: [
        "Lee las campañas activas del BigQuery del cliente y las planificadas de Cloud SQL.",
        "Le pasa los datos a los modelos y recibe el resultado.",
        "Guarda las alertas en Cloud SQL, donde la app las muestra en la plataforma del cliente.",
        "Envía las alertas por Slack y Gmail a los canales que configuró el Client Manager.",
        "Algunos procesos corren por calendario y otros a pedido.",
      ],
    }),
    service({
      id: "alert-models",
      x: 1350,
      y: 620,
      logos: [logo("cloud-run"), logo("vertex-ai")],
      title: "Modelos",
      subtitle: "Cloud Run y Vertex AI",
      description:
        "Servicios de Cloud Run y modelos de Vertex AI que analizan los datos de cada evaluación. Son compartidos y no acceden a datos: reciben lo que tienen que analizar y devuelven el resultado.",
      details: ["Su costo se reparte entre los clientes con la tabla de uso."],
    }),
    service({
      id: "alert-notifications",
      x: 1350,
      y: 720,
      logos: [logo("slack"), logo("gmail")],
      title: "Notificaciones",
      subtitle: "Slack y Gmail",
      description: "Canales por los que llegan las alertas a los equipos de cada cliente.",
    }),
  ],
  edges: [
    { id: "admins-login", source: "admins", from: "right", target: "login-panel", to: "left-hi" },
    { id: "managers-login", source: "client-managers", from: "right", target: "login-panel", to: "left-lo" },
    { id: "teams-login", source: "teams", from: "right", target: "login-app", to: "left" },
    { id: "login-provisioning", source: "login-panel", from: "right-hi", target: "client-provisioning", to: "left" },
    { id: "login-settings", source: "login-panel", from: "right-lo", target: "client-settings", to: "left" },
    { id: "login-operation", source: "login-app", from: "right", target: "operation-app", to: "left" },
    {
      id: "provisioning-provisioner",
      source: "client-provisioning",
      from: "right",
      target: "provisioner",
      to: "left",
      label: "dispara",
    },
    {
      id: "provisioning-settings",
      source: "client-provisioning",
      from: "bottom",
      target: "client-settings",
      to: "top",
      label: "asigna Client Manager",
    },
    {
      id: "settings-config",
      source: "client-settings",
      from: "bottom",
      target: "control-config",
      to: "top",
      direction: "two-way",
    },
    {
      id: "config-orchestrator",
      source: "control-config",
      from: "right",
      target: "orchestrator",
      to: "left",
    },
    {
      id: "config-operation",
      source: "control-config",
      from: "bottom-left",
      target: "operation-app",
      to: "top-left",
      label: "solo lectura",
    },
    {
      id: "operation-orchestrator",
      source: "operation-app",
      from: "top-right",
      target: "orchestrator",
      to: "bottom",
      label: "encola acciones",
    },
    {
      id: "operation-briefs",
      source: "operation-app",
      from: "bottom",
      target: "brief-module",
      to: "top",
      direction: "two-way",
    },
    {
      id: "operation-database",
      source: "operation-app",
      from: "bottom-right",
      target: "app-database",
      to: "top",
      direction: "two-way",
    },
    {
      id: "briefs-database",
      source: "brief-module",
      from: "right",
      target: "app-database",
      to: "left",
      label: "briefs",
    },
    {
      id: "database-activity",
      source: "app-database",
      from: "bottom",
      target: "activity-log",
      to: "top",
      label: "registra",
    },
    {
      id: "operation-dataset",
      source: "operation-app",
      from: "right",
      target: "client-resources",
      to: "bottom-left",
      label: "lee el dataset del cliente elegido",
    },
    {
      id: "provisioner-resources",
      source: "provisioner",
      from: "right",
      target: "client-resources",
      to: "left",
      label: "crea recursos",
      stepPosition: 0.75,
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
      id: "orchestrator-alerts",
      source: "orchestrator",
      from: "right-lo",
      target: "alert-evaluation",
      to: "left-hi",
      stepPosition: 0.375,
    },
    {
      id: "alerts-dataset",
      source: "alert-evaluation",
      from: "top-right",
      target: "client-resources",
      to: "bottom-right",
      label: "campañas activas",
      stepPosition: 0.75,
    },
    {
      id: "alerts-database",
      source: "alert-evaluation",
      from: "left-lo",
      target: "app-database",
      to: "right",
      direction: "two-way",
      label: "plan y alertas",
    },
    {
      id: "alerts-models",
      source: "alert-evaluation",
      from: "right",
      target: "alert-models",
      to: "left",
      direction: "two-way",
    },
    {
      id: "alerts-notifications",
      source: "alert-evaluation",
      from: "bottom",
      target: "alert-notifications",
      to: "left",
    },
    {
      id: "worker-sa",
      source: "client-worker",
      from: "top",
      target: "client-sa",
      to: "bottom",
      label: "corre con",
    },
    { id: "sa-dataset", source: "client-sa", from: "right-hi", target: "client-dataset", to: "left" },
    { id: "sa-bucket", source: "client-sa", from: "right", target: "client-bucket", to: "left" },
    { id: "sa-secrets", source: "client-sa", from: "right-lo", target: "client-secrets", to: "left" },
    {
      id: "worker-platforms",
      source: "client-worker",
      from: "right-hi",
      target: "media-platforms",
      to: "left",
      direction: "two-way",
      label: "extrae y envía campañas",
    },
  ],
};

const architectureSimple: FlowDiagramSpec = {
  nodes: [
    service({
      id: "admins",
      x: 0,
      y: 40,
      width: 210,
      height: ACTOR_HEIGHT,
      icon: UserIcon,
      title: "Administradores",
      subtitle: "Plataforma y cada cliente",
      roleTone: "admin",
      description:
        "Quienes dan de alta a los clientes nuevos y los configuran: quién tiene acceso, qué alertas reciben y qué cuentas de medios se conectan.",
    }),
    service({
      id: "teams",
      x: 0,
      y: 250,
      width: 190,
      height: ACTOR_HEIGHT,
      icon: UserGroupIcon,
      title: "Equipos de medios",
      subtitle: "Operan cada cliente",
      roleTone: "team",
      description:
        "Las personas de Monks que cargan los briefs y operan las campañas del cliente que eligen. Solo ven los datos de los clientes a los que tienen acceso.",
    }),
    service({
      id: "access",
      x: 250,
      y: 145,
      width: 190,
      icon: ShieldCheckIcon,
      title: "Acceso con Google",
      subtitle: "Cuenta de Monks",
      description:
        "Todas las personas entran con su cuenta de Google de Monks. Nadie necesita usuarios ni contraseñas nuevas, y solo pasan las cuentas autorizadas.",
    }),
    service({
      id: "panel",
      x: 500,
      y: 40,
      width: 220,
      height: ACTOR_HEIGHT,
      icon: Cog6ToothIcon,
      title: "Panel de administración",
      subtitle: "Clientes, accesos y costos",
      description:
        "Donde los administradores dan de alta clientes, definen quién accede a cada uno y ven cuánto cuesta operar cada cliente.",
    }),
    service({
      id: "app",
      x: 500,
      y: 250,
      width: 220,
      height: ACTOR_HEIGHT,
      icon: Squares2X2Icon,
      title: "Aplicación de medios",
      subtitle: "Briefs, campañas y alertas",
      description:
        "Donde los equipos cargan los briefs, preparan y envían las campañas y ven los resultados y las alertas de su cliente. Es la misma aplicación para todos los clientes.",
    }),
    service({
      id: "activity",
      x: 500,
      y: 380,
      width: 210,
      icon: ClipboardDocumentListIcon,
      title: "Registro de actividad",
      subtitle: "Quién hizo qué y cuándo",
      description:
        "Cada brief, envío y cambio queda registrado con su autor, el cliente y la fecha, para poder auditarlo después.",
    }),
    service({
      id: "client-space",
      x: 790,
      y: 40,
      width: 230,
      height: ACTOR_HEIGHT,
      icon: CircleStackIcon,
      title: "Espacio de cada cliente",
      subtitle: "Datos y credenciales propios",
      description:
        "Cada cliente tiene sus propios datos, archivos y credenciales de las plataformas, separados de los de los demás clientes.",
    }),
    service({
      id: "automation",
      x: 790,
      y: 145,
      width: 240,
      height: ACTOR_HEIGHT,
      icon: ArrowPathIcon,
      title: "Automatización por cliente",
      subtitle: "Trae datos y envía campañas",
      description:
        "Un proceso automático por cliente. Es el único que habla con las plataformas de medios: trae los resultados y envía las campañas que preparan los equipos.",
    }),
    service({
      id: "alerts",
      x: 790,
      y: 250,
      width: 210,
      height: ACTOR_HEIGHT,
      icon: BellAlertIcon,
      title: "Alertas",
      subtitle: "Avisan si algo se desvía",
      description:
        "Compara lo planificado con lo que está corriendo y avisa cuando una campaña se desvía o deja de gastar. El aviso se ve en la aplicación y llega por Slack y por correo.",
    }),
    service({
      id: "platforms",
      x: 1080,
      y: 145,
      width: 210,
      height: ACTOR_HEIGHT,
      icon: GlobeAltIcon,
      title: "Plataformas de medios",
      subtitle: "Y más por sumar",
      description:
        "Hoy Google Ads, Meta, TikTok y DV360. Se pueden agregar más plataformas sin cambiar el resto de la solución.",
    }),
  ],
  edges: [
    { id: "admins-access", source: "admins", from: "right", target: "access", to: "left-hi" },
    { id: "teams-access", source: "teams", from: "right", target: "access", to: "left-lo" },
    { id: "access-panel", source: "access", from: "right-hi", target: "panel", to: "left" },
    { id: "access-app", source: "access", from: "right-lo", target: "app", to: "left" },
    { id: "panel-space", source: "panel", from: "right", target: "client-space", to: "left", label: "crea y configura" },
    { id: "app-automation", source: "app", from: "right-hi", target: "automation", to: "left", label: "pide acciones" },
    { id: "app-alerts", source: "app", from: "right-lo", target: "alerts", to: "left" },
    { id: "app-activity", source: "app", from: "bottom", target: "activity", to: "top", label: "registra" },
    {
      id: "automation-platforms",
      source: "automation",
      from: "right",
      target: "platforms",
      to: "left",
      direction: "two-way",
      label: "datos y campañas",
    },
  ],
};

const provisioning: FlowDiagramSpec = {
  nodes: [
    service({
      id: "admin",
      x: 0,
      y: 94,
      width: 200,
      height: ACTOR_HEIGHT,
      icon: UserIcon,
      title: "Admin de plataforma",
      subtitle: "Perfil técnico",
      roleTone: "admin",
      description: "Un admin de plataforma, con perfil técnico, crea el cliente desde el panel.",
    }),
    service({
      id: "admin-panel",
      x: 250,
      y: 100,
      width: 200,
      logos: [logo("cloud-run")],
      title: "Alta de clientes",
      subtitle: "Panel · solo admins",
      description:
        "El admin carga el cliente. Se guarda en Firestore como «En creación» y el panel encola el pedido de alta.",
    }),
    status({
      id: "status-provisioning",
      x: 510,
      y: 108,
      status: "provisioning",
      title: "En creación",
      description: "Estado del cliente desde que se carga hasta que la automatización termina de crear sus recursos.",
    }),
    service({
      id: "request-queue",
      x: 750,
      y: 100,
      width: 200,
      logos: [logo("cloud-tasks")],
      title: "Pedido encolado",
      subtitle: "Cliente, región y tier",
      description:
        "El pedido lleva parámetros cerrados: identificador del cliente, región y tier. No acepta configuración libre.",
    }),
    service({
      id: "provisioner",
      x: 1010,
      y: 100,
      width: 220,
      logos: [logo("cloud-build"), logo("terraform")],
      title: "Provisioner",
      subtitle: "Crea los recursos",
      description:
        "Crea de forma automatizada los recursos del cliente (utilizando, por ejemplo, Terraform). Se puede reintentar sin duplicar nada.",
      details: [
        "Su cuenta de servicio puede crear otras cuentas y asignar permisos; por eso está separada de la cuenta de la app.",
        "Fase inicial: el panel abre un pedido de cambio en el repositorio y la creación corre cuando se aprueba. Después se automatiza del todo.",
        "La baja de un cliente usa la misma automatización para eliminar sus recursos.",
        "Guarda un registro de lo que creó para cada cliente en un bucket de Cloud Storage, separado por cliente. Con ese registro, un reintento crea solo lo que falta, un release aplica solo las diferencias y una baja sabe qué eliminar.",
      ],
    }),
    status({
      id: "status-error",
      x: 1030,
      y: 0,
      status: "error",
      title: "Con error",
      description:
        "Si la creación falla, el cliente queda «Con error» y se puede reintentar desde el panel. El pedido vuelve a la cola.",
    }),
    service({
      id: "client-resources",
      x: 1005,
      y: 261,
      width: 230,
      height: 70,
      logos: CLIENT_RESOURCE_LOGOS,
      title: "Recursos del cliente",
      description:
        "Dataset, bucket, cuenta de servicio, secretos y Cloud Run Job del cliente, todos en el mismo proyecto de GCP.",
    }),
    service({
      id: "provisioning-outputs",
      x: 735,
      y: 270,
      width: 230,
      logos: [logo("firestore")],
      title: "Resultado en Firestore",
      subtitle: "Nombres de los recursos",
      description:
        "Los datos de los recursos creados se guardan en Firestore y el cliente pasa a «Activo».",
    }),
    status({
      id: "status-active",
      x: 510,
      y: 278,
      status: "active",
      title: "Activo",
      description: "El cliente tiene sus recursos creados y ya puede operar.",
    }),
    service({
      id: "creation-notification",
      x: 495,
      y: 380,
      logos: [logo("slack")],
      title: "Notificaciones",
      subtitle: "Aviso de cliente creado",
      description:
        "Cuando el cliente pasa a «Activo», se manda un aviso por Slack a quien corresponda para informar que el cliente ya está creado.",
    }),
    service({
      id: "manager-assignment",
      x: 230,
      y: 270,
      width: 220,
      icon: UserPlusIcon,
      title: "Asigna Client Manager",
      subtitle: "Lo hace el admin",
      description: "Con el cliente activo, el admin le asigna un Client Manager.",
    }),
    service({
      id: "client-manager",
      x: 0,
      y: 264,
      width: 190,
      height: ACTOR_HEIGHT,
      icon: UserIcon,
      title: "Client Manager",
      subtitle: "Configura el cliente",
      roleTone: "client-manager",
      description:
        "Desde acá el cliente queda en manos del Client Manager: define quién tiene acceso, la configuración general y conecta las cuentas de las plataformas.",
    }),
  ],
  edges: [
    { id: "admin-panel", source: "admin", from: "right", target: "admin-panel", to: "left" },
    { id: "panel-provisioning", source: "admin-panel", from: "right", target: "status-provisioning", to: "left" },
    { id: "provisioning-queue", source: "status-provisioning", from: "right", target: "request-queue", to: "left" },
    { id: "queue-provisioner", source: "request-queue", from: "right", target: "provisioner", to: "left" },
    {
      id: "provisioner-resources",
      source: "provisioner",
      from: "bottom",
      target: "client-resources",
      to: "top",
      label: "crea",
    },
    {
      id: "resources-outputs",
      source: "client-resources",
      from: "left",
      target: "provisioning-outputs",
      to: "right",
    },
    { id: "outputs-active", source: "provisioning-outputs", from: "left", target: "status-active", to: "right" },
    { id: "active-notification", source: "status-active", from: "bottom", target: "creation-notification", to: "top" },
    { id: "active-assignment", source: "status-active", from: "left", target: "manager-assignment", to: "right" },
    { id: "assignment-manager", source: "manager-assignment", from: "left", target: "client-manager", to: "right" },
    {
      id: "provisioner-error",
      source: "provisioner",
      from: "top",
      target: "status-error",
      to: "bottom",
      label: "falla",
    },
    {
      id: "error-retry",
      source: "status-error",
      from: "left",
      target: "request-queue",
      to: "top",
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
      width: 230,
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
      width: 220,
      logos: [logo("firestore")],
      title: "Metadata de conexiones",
      subtitle: "Firestore",
      description: "En Firestore solo se guarda metadata, nunca el token.",
      details: [
        "Cuentas conectadas.",
        "Quién las conectó y cuándo.",
        "Estado del token.",
      ],
    }),
    service({
      id: "client-user",
      x: 0,
      y: 134,
      height: ACTOR_HEIGHT,
      icon: UserIcon,
      title: "Client Manager",
      subtitle: "Conecta las cuentas",
      roleTone: "client-manager",
      description: "El Client Manager del cliente conecta las cuentas de las plataformas desde el panel.",
    }),
    service({
      id: "connect-panel",
      x: 270,
      y: 140,
      logos: [logo("cloud-run")],
      title: "Panel de configuración",
      subtitle: "Conectar Google Ads",
      description:
        "El panel inicia el flujo OAuth con la plataforma y recibe el refresh token del cliente.",
    }),
    service({
      id: "media-platforms",
      x: 580,
      y: 131,
      height: 84,
      logos: MEDIA_PLATFORM_LOGOS,
      title: "Plataformas de medios",
      subtitle: "OAuth y APIs",
      description:
        "El Client Manager autoriza el acceso en la plataforma. Después, el worker usa esas credenciales para llamar a las APIs.",
    }),
    service({
      id: "client-secret",
      x: 270,
      y: 280,
      logos: [logo("secret-manager")],
      title: "Secretos del cliente",
      subtitle: "Secret Manager",
      description:
        "Todas las credenciales de plataforma de un cliente se guardan en sus propios secretos. Solo las puede leer la cuenta de servicio de ese cliente.",
      details: [
        "Las credenciales de la plataforma del cliente, por ejemplo su developer token de Google Ads o su app de Meta.",
        "El refresh token que se obtiene al conectar las cuentas por OAuth.",
      ],
    }),
    service({
      id: "client-worker",
      x: 580,
      y: 280,
      logos: [logo("cloud-run")],
      title: "Worker del cliente",
      subtitle: "Con la cuenta del cliente",
      description:
        "El worker usa solo las credenciales de su cliente para operar sus cuentas. Ningún cliente comparte credenciales con otro.",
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
      label: "solo su cuenta",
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

const delegation: FlowDiagramSpec = {
  nodes: [
    service({
      id: "admins",
      x: 0,
      y: 40,
      width: 220,
      height: ACTOR_HEIGHT,
      icon: UserIcon,
      title: "Admin de plataforma",
      subtitle: "Perfil técnico · global",
      roleTone: "admin",
      description:
        "Rol técnico y global, fuera de las membresías. Da de alta y de baja a los clientes y les asigna un Client Manager. Puede ver los datos de todos los clientes para controlar calidad y consistencia.",
    }),
    service({
      id: "client-managers",
      x: 320,
      y: 40,
      width: 220,
      height: ACTOR_HEIGHT,
      icon: UserIcon,
      title: "Client Manager",
      subtitle: "Uno por cliente o más",
      roleTone: "client-manager",
      description:
        "Administra su cliente: quién tiene acceso y con qué rol, la configuración general y la conexión de las cuentas. Solo puede dar los roles de operación; no puede nombrar a otro Client Manager.",
    }),
    {
      kind: "membership",
      id: "client-teams",
      x: 640,
      y: 22,
      width: 300,
      height: 100,
      title: "Equipo del cliente",
      subtitle: "Personas o grupos de Google",
      pills: OPERATION_ROLE_NAMES,
      description:
        "Cada acceso es una membresía: une a una persona, o a un grupo de Google, con un cliente y un rol. Si es un grupo, quien entra al grupo hereda el acceso y quien sale lo pierde.",
      details: [
        "Lead: aprueba los briefs y el envío de campañas.",
        "Operador: carga los briefs y prepara las campañas.",
        "Lectura: consulta datos y alertas, sin modificar nada.",
      ],
    },
    service({
      id: "audit-log",
      x: 320,
      y: 200,
      width: 220,
      icon: ClipboardDocumentListIcon,
      title: "Audit log",
      subtitle: "Quién, qué y cuándo",
      description:
        "Registra cada alta, baja y cambio de rol, además de los cambios de tokens y de configuración. Se guarda en Firestore.",
    }),
  ],
  edges: [
    {
      id: "admins-managers",
      source: "admins",
      from: "right",
      target: "client-managers",
      to: "left",
      label: "asigna",
    },
    {
      id: "managers-teams",
      source: "client-managers",
      from: "right",
      target: "client-teams",
      to: "left",
      label: "da acceso",
    },
    { id: "admins-audit", source: "admins", from: "bottom", target: "audit-log", to: "left" },
    { id: "managers-audit", source: "client-managers", from: "bottom", target: "audit-log", to: "top" },
    { id: "teams-audit", source: "client-teams", from: "bottom", target: "audit-log", to: "right" },
  ],
};

const accessCheck: FlowDiagramSpec = {
  nodes: [
    service({
      id: "user",
      x: 0,
      y: 150,
      width: 190,
      icon: UserIcon,
      title: "Usuario",
      subtitle: "Cuenta de Monks",
      description: "Cada persona entra con su cuenta de Google de Monks. No hay usuarios ni contraseñas propias.",
    }),
    service({
      id: "login",
      x: 250,
      y: 150,
      width: 200,
      logos: [logo("identity-aware-proxy")],
      title: "Login de Google",
      subtitle: "IAP",
      description:
        "Identity-Aware Proxy deja entrar solo a cuentas autorizadas. Al panel entran los admins y los Client Managers; a la app, los equipos.",
    }),
    service({
      id: "client-selection",
      x: 510,
      y: 150,
      width: 190,
      icon: CursorArrowRaysIcon,
      title: "Elige el cliente",
      subtitle: "En la app",
      description: "El usuario elige el cliente para el que va a operar. La app nunca confía en esa elección sin validarla.",
    }),
    {
      kind: "decision",
      id: "access-decision",
      x: 760,
      y: 150,
      width: 200,
      height: 52,
      title: "¿Tiene acceso?",
      description:
        "La capa única de acceso a datos valida el acceso antes de cada consulta. Por defecto, nadie ve nada.",
      details: [
        "Sí, si tiene una membresía en ese cliente, propia o por un grupo de Google.",
        "Sí, si es admin de plataforma: ve todos los clientes para controlar calidad y consistencia.",
      ],
    },
    service({
      id: "memberships",
      x: 760,
      y: 20,
      width: 200,
      logos: [logo("firestore")],
      title: "Membresías",
      subtitle: "Firestore",
      description: "Las membresías y los roles viven en Firestore, en el plano de control. La app solo los lee.",
    }),
    service({
      id: "client-data",
      x: 1030,
      y: 150,
      width: 230,
      logos: [logo("bigquery"), logo("cloud-sql")],
      title: "Datos de ese cliente",
      subtitle: "BigQuery y Cloud SQL",
      description: "La consulta solo trae datos del cliente elegido.",
      details: [
        "En BigQuery, la capa consulta el dataset de ese cliente.",
        "En Cloud SQL, Row Level Security filtra las filas de ese cliente como segunda barrera.",
      ],
    }),
    service({
      id: "access-denied",
      x: 760,
      y: 280,
      width: 200,
      icon: NoSymbolIcon,
      title: "Acceso denegado",
      subtitle: "No ve ningún dato",
      description: "Sin membresía en ese cliente, la app rechaza el pedido y no consulta ningún dato.",
    }),
  ],
  edges: [
    { id: "user-login", source: "user", from: "right", target: "login", to: "left" },
    { id: "login-selection", source: "login", from: "right", target: "client-selection", to: "left" },
    { id: "selection-decision", source: "client-selection", from: "right", target: "access-decision", to: "left" },
    {
      id: "memberships-decision",
      source: "memberships",
      from: "bottom",
      target: "access-decision",
      to: "top",
      label: "consulta",
    },
    {
      id: "decision-data",
      source: "access-decision",
      from: "right",
      target: "client-data",
      to: "left",
      label: "sí",
    },
    {
      id: "decision-denied",
      source: "access-decision",
      from: "bottom",
      target: "access-denied",
      to: "top",
      label: "no",
    },
  ],
};

const cost: FlowDiagramSpec = {
  nodes: [
    {
      kind: "group",
      id: "direct-spend",
      x: 0,
      y: 0,
      width: 260,
      height: 360,
      title: "Costo directo · por cliente",
    },
    {
      kind: "group",
      id: "shared-spend",
      x: 0,
      y: 400,
      width: 260,
      height: 360,
      title: "Costo compartido · se reparte",
    },
    service({
      id: "client-jobs",
      x: 15,
      y: 50,
      width: 230,
      logos: [logo("cloud-run")],
      title: "Jobs del cliente",
      subtitle: "Worker y alertas",
      description: "El worker y la evaluación de alertas de cada cliente llevan la etiqueta del cliente.",
      details: ["La etiqueta va en la plantilla del job; si se pone en otro nivel, no llega a la facturación."],
    }),
    service({
      id: "client-queries",
      x: 15,
      y: 130,
      width: 230,
      logos: [logo("bigquery")],
      title: "Consultas de BigQuery",
      subtitle: "Del worker, alertas y app",
      description:
        "Cada consulta lleva la etiqueta del cliente desde que se lanza: no se puede agregar después.",
      details: [
        "Con precio por consulta, la etiqueta alcanza para atribuir el costo.",
        "Con capacidad reservada, el costo se reparte según el tiempo de procesamiento de cada cliente.",
      ],
    }),
    service({
      id: "client-storage",
      x: 15,
      y: 210,
      width: 230,
      logos: [logo("bigquery"), logo("cloud-storage")],
      title: "Datos y archivos",
      subtitle: "Dataset y bucket",
      description: "El dataset y el bucket de cada cliente llevan su etiqueta, y su almacenamiento se le atribuye directo.",
    }),
    service({
      id: "client-llm",
      x: 15,
      y: 290,
      width: 230,
      logos: [logo("vertex-ai")],
      title: "Llamadas a Gemini",
      subtitle: "Vertex AI",
      description: "Cada llamada lleva la etiqueta del cliente en el pedido, así su costo se atribuye directo.",
    }),
    service({
      id: "shared-app",
      x: 15,
      y: 450,
      width: 230,
      logos: [logo("cloud-run"), logo("cloud-sql")],
      title: "App de operación",
      subtitle: "Según el uso por cliente",
      description: "La app y su Cloud SQL se reparten según la cantidad de pedidos de cada cliente.",
    }),
    service({
      id: "shared-models",
      x: 15,
      y: 530,
      width: 230,
      logos: [logo("cloud-run")],
      title: "Modelos de alertas",
      subtitle: "Según el tiempo de proceso",
      description: "Los modelos compartidos se reparten según el tiempo de proceso que usó cada cliente.",
    }),
    service({
      id: "shared-control-plane",
      x: 15,
      y: 610,
      width: 230,
      logos: [logo("cloud-run"), logo("firestore")],
      title: "Plano de control",
      subtitle: "En partes iguales",
      description:
        "El panel, Firestore, el provisioner y el orquestador se reparten en partes iguales entre los clientes activos.",
    }),
    service({
      id: "shared-platform",
      x: 15,
      y: 690,
      width: 230,
      icon: ServerStackIcon,
      title: "Resto del proyecto",
      subtitle: "Según el costo directo",
      description:
        "Lo que no lleva etiqueta y no es de ningún componente compartido (por ejemplo, logs y red) se reparte en proporción al costo directo de cada cliente.",
    }),
    service({
      id: "billing-export",
      x: 340,
      y: 160,
      width: 230,
      logos: [logo("billing")],
      title: "Facturación de GCP",
      subtitle: "Exportación detallada",
      description:
        "Exportación detallada de la facturación a BigQuery. Trae el costo de cada recurso con sus etiquetas, directo y compartido.",
      details: ["Solo trae datos desde que se activa, así que conviene activarla cuanto antes."],
    }),
    service({
      id: "usage-events",
      x: 340,
      y: 630,
      width: 230,
      logos: [logo("bigquery")],
      title: "Uso por cliente",
      subtitle: "Pedidos y tiempo de proceso",
      description:
        "La app y los modelos registran cuánto usa cada cliente. Es la medida con la que se reparte lo compartido.",
    }),
    service({
      id: "cost-job",
      x: 640,
      y: 400,
      width: 230,
      logos: [logo("cloud-scheduler"), logo("cloud-run")],
      title: "Job de costos",
      subtitle: "Corre todos los días",
      description:
        "Todos los días suma el costo directo de cada cliente y le agrega su parte de lo compartido. La regla de reparto vive solo acá.",
      details: [
        "Recalcula los últimos días, porque la facturación puede tardar en llegar o corregirse.",
        "Concilia contra el total de la factura: la suma de los clientes más lo no atribuido tiene que dar el total.",
        "Unos días después de terminar el mes, lo cierra y ya no lo recalcula.",
      ],
    }),
    service({
      id: "cost-table",
      x: 940,
      y: 400,
      width: 230,
      logos: [logo("bigquery")],
      title: "Costos por cliente",
      subtitle: "Por día y por mes",
      description:
        "Costo de cada cliente por día, directo y repartido, en un dataset de costos compartido. Los meses cerrados quedan como histórico.",
    }),
    service({
      id: "unattributed-cost",
      x: 640,
      y: 540,
      width: 230,
      icon: ExclamationTriangleIcon,
      title: "Sin atribuir",
      subtitle: "Se reporta aparte",
      description:
        "Gasto sin dueño claro. No se le asigna a ningún cliente a la fuerza: se muestra aparte, solo a los admins, para revisarlo.",
    }),
    service({
      id: "cost-dashboard",
      x: 1240,
      y: 320,
      width: 230,
      icon: ChartBarIcon,
      title: "Costos en el panel",
      subtitle: "Admins y Client Managers",
      description:
        "Visualizaciones construidas en el panel del plano de control, con los mismos accesos que el resto del panel.",
      details: [
        "Los admins ven todos los clientes, con totales, comparaciones y lo no atribuido.",
        "Cada Client Manager ve solo su cliente.",
        "Muestra el mes en curso actualizado al día y el histórico por mes.",
      ],
    }),
    service({
      id: "cost-report",
      x: 1240,
      y: 480,
      width: 230,
      logos: [logo("gmail")],
      title: "Reporte mensual",
      subtitle: "Por mail",
      description:
        "Cuando se cierra el mes, se envía un resumen por mail. Los admins reciben el de todos los clientes y cada Client Manager el de su cliente.",
    }),
  ],
  edges: [
    {
      id: "direct-billing",
      source: "direct-spend",
      from: "right",
      target: "billing-export",
      to: "left-hi",
      stepPosition: 0.3,
    },
    {
      id: "shared-billing",
      source: "shared-spend",
      from: "right-hi",
      target: "billing-export",
      to: "left-lo",
      stepPosition: 0.6,
    },
    {
      id: "shared-usage",
      source: "shared-spend",
      from: "right-lo",
      target: "usage-events",
      to: "left",
    },
    {
      id: "billing-job",
      source: "billing-export",
      from: "right",
      target: "cost-job",
      to: "left-hi",
      label: "costo",
      stepPosition: 0.35,
    },
    {
      id: "usage-job",
      source: "usage-events",
      from: "right",
      target: "cost-job",
      to: "left-lo",
      label: "uso",
      stepPosition: 0.65,
    },
    { id: "job-table", source: "cost-job", from: "right", target: "cost-table", to: "left" },
    { id: "job-unattributed", source: "cost-job", from: "bottom", target: "unattributed-cost", to: "top" },
    {
      id: "table-dashboard",
      source: "cost-table",
      from: "right-hi",
      target: "cost-dashboard",
      to: "left",
      label: "a diario",
      stepPosition: 0.4,
    },
    {
      id: "table-report",
      source: "cost-table",
      from: "right-lo",
      target: "cost-report",
      to: "left",
      label: "cada mes",
      stepPosition: 0.6,
    },
  ],
};

const releases: FlowDiagramSpec = {
  nodes: [
    service({
      id: "release",
      x: 0,
      y: 120,
      width: 190,
      logos: [logo("cloud-build")],
      title: "Nueva versión",
      subtitle: "Se publica un release",
      description:
        "Cada versión nueva del código se despliega una sola vez para todos los clientes, siguiendo siempre los mismos pasos.",
    }),
    service({
      id: "staging",
      x: 250,
      y: 120,
      width: 200,
      logos: [logo("cloud-run")],
      title: "Staging",
      subtitle: "Proyecto separado",
      description:
        "La versión se despliega primero en un proyecto de staging, separado de producción, con los mismos pasos, y se corren las pruebas.",
    }),
    {
      kind: "decision",
      id: "tests-decision",
      x: 510,
      y: 120,
      width: 210,
      height: 52,
      title: "¿Pasan las pruebas?",
      description:
        "La decisión es automática: si las pruebas pasan, la versión sigue a producción sin aprobación manual.",
    },
    status({
      id: "release-stopped",
      x: 515,
      y: 0,
      status: "error",
      title: "Se frena el release",
      description: "Si las pruebas fallan, la versión no llega a producción y ningún cliente se ve afectado.",
    }),
    service({
      id: "migrations",
      x: 760,
      y: 120,
      width: 220,
      logos: [logo("cloud-sql"), logo("bigquery")],
      title: "Migraciones",
      subtitle: "Cloud SQL y datasets",
      description:
        "Primero se migran las bases, con cambios compatibles hacia atrás: el código anterior tiene que seguir funcionando mientras se despliega el nuevo.",
      details: [
        "El Cloud SQL compartido se migra una sola vez, con un backup previo.",
        "Un job recorre los datasets de todos los clientes y aplica las migraciones pendientes. Se puede correr de nuevo sin efectos duplicados.",
        "Las migraciones no se revierten: si algo sale mal, se corrige con una migración nueva.",
      ],
    }),
    service({
      id: "shared-services",
      x: 760,
      y: 270,
      width: 220,
      logos: [logo("cloud-run")],
      title: "Servicios compartidos",
      subtitle: "Panel, app y modelos",
      description:
        "El panel, la app de operación y los modelos de alertas pasan a la nueva versión con tráfico gradual.",
      details: ["Si algo falla, el tráfico vuelve a la revisión anterior."],
    }),
    service({
      id: "client-jobs",
      x: 500,
      y: 270,
      width: 220,
      logos: [logo("cloud-run")],
      title: "Jobs y recursos",
      subtitle: "De todos los clientes",
      description:
        "Los jobs de todos los clientes (worker y evaluación de alertas) pasan a la nueva imagen a la vez, y sus recursos se actualizan de forma automatizada.",
      details: ["Si la actualización falla en un cliente, se reintenta ese cliente sin afectar al resto."],
    }),
    service({
      id: "all-clients",
      x: 250,
      y: 270,
      width: 200,
      icon: BuildingOffice2Icon,
      title: "Todos los clientes",
      subtitle: "En la nueva versión",
      description: "Al terminar, todos los clientes quedan en la misma versión.",
    }),
    service({
      id: "rollback",
      x: 500,
      y: 400,
      width: 220,
      icon: ArrowUturnLeftIcon,
      title: "Vuelta atrás",
      subtitle: "A la versión anterior",
      description:
        "Los servicios vuelven a su revisión anterior y los jobs a la imagen anterior. Las bases no se revierten porque sus cambios son compatibles con el código anterior.",
    }),
  ],
  edges: [
    { id: "release-staging", source: "release", from: "right", target: "staging", to: "left" },
    { id: "staging-decision", source: "staging", from: "right", target: "tests-decision", to: "left" },
    {
      id: "decision-stopped",
      source: "tests-decision",
      from: "top",
      target: "release-stopped",
      to: "bottom",
      label: "no",
    },
    {
      id: "decision-migrations",
      source: "tests-decision",
      from: "right",
      target: "migrations",
      to: "left",
      label: "sí",
    },
    { id: "migrations-services", source: "migrations", from: "bottom", target: "shared-services", to: "top" },
    { id: "services-jobs", source: "shared-services", from: "left", target: "client-jobs", to: "right" },
    { id: "jobs-clients", source: "client-jobs", from: "left", target: "all-clients", to: "right" },
    {
      id: "services-rollback",
      source: "shared-services",
      from: "bottom",
      target: "rollback",
      to: "right",
      label: "si falla",
    },
    {
      id: "jobs-rollback",
      source: "client-jobs",
      from: "bottom",
      target: "rollback",
      to: "top",
      label: "si falla",
    },
  ],
};

export const MULTI_CLIENT_DIAGRAMS: Record<MultiClientDiagramKey, FlowDiagramSpec> = {
  architecture,
  architectureSimple,
  provisioning,
  tokens,
  delegation,
  accessCheck,
  cost,
  releases,
};
