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

import type { L10n } from "@/i18n/config";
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

// Every user-visible text is localized (es, en, pt).
type NodeDetail = {
  description?: L10n;
  details?: L10n<string[]>;
};

export type ServiceNodeSpec = NodeBase &
  NodeDetail & {
    kind: "service";
    title: L10n;
    subtitle?: L10n;
    logos?: string[];
    icon?: HeroIcon;
    roleTone?: RoleTone;
  };

export type GroupNodeSpec = NodeBase & {
  kind: "group";
  title: L10n;
  stacked?: boolean;
};

export type StatusNodeSpec = NodeBase &
  NodeDetail & {
    kind: "status";
    status: ClientStatus;
    title: L10n;
  };

export type MembershipNodeSpec = NodeBase &
  NodeDetail & {
    kind: "membership";
    title: L10n;
    subtitle: L10n;
    pills: L10n<string[]>;
  };

export type DecisionNodeSpec = NodeBase &
  NodeDetail & {
    kind: "decision";
    title: L10n;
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
  label?: L10n;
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


const OPERATION_ROLE_NAMES: L10n<string[]> = {
  es: ["Lead", "Operador", "Lectura"],
  en: ["Lead", "Operator", "Read-only"],
  pt: ["Lead", "Operador", "Leitura"],
};

// Same text in every locale, for names that are not translated.
const same = (text: string): L10n => ({ es: text, en: text, pt: text });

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
      title: {
        es: "Plano de control · admins y Client Managers",
        en: "Control plane · admins and Client Managers",
        pt: "Plano de controle · admins e Client Managers",
      },
    },
    {
      kind: "group",
      id: "operation-group",
      x: 470,
      y: 440,
      width: 550,
      height: 340,
      title: {
        es: "App Media OS · equipos",
        en: "Media OS app · teams",
        pt: "App Media OS · equipes",
      },
    },
    {
      kind: "group",
      id: "client-resources",
      x: 1080,
      y: 0,
      width: 500,
      height: 420,
      title: {
        es: "Recursos por cliente · automatizados",
        en: "Per-client resources · automated",
        pt: "Recursos por cliente · automatizados",
      },
      stacked: true,
    },
    {
      kind: "group",
      id: "alert-module",
      x: 1080,
      y: 560,
      width: 500,
      height: 230,
      title: { es: "Módulo de alertas", en: "Alerts module", pt: "Módulo de alertas" },
    },
    service({
      id: "login-panel",
      x: 250,
      y: 110,
      width: 190,
      logos: [logo("identity-aware-proxy")],
      title: { es: "Login de Google", en: "Google sign-in", pt: "Login do Google" },
      subtitle: { es: "IAP · plano de control", en: "IAP · control plane", pt: "IAP · plano de controle" },
      description: {
        es: "Identity-Aware Proxy del panel. Valida la cuenta de Google de Monks antes de que el pedido llegue al plano de control y deja pasar solo a los admins de plataforma y a los Client Managers.",
        en: "Identity-Aware Proxy for the panel. It checks the Monks Google account before the request reaches the control plane and only lets platform admins and Client Managers through.",
        pt: "Identity-Aware Proxy do painel. Valida a conta Google da Monks antes de o pedido chegar ao plano de controle e só deixa passar os admins da plataforma e os Client Managers.",
      },
      details: {
        es: [
          "Es un acceso separado del de la app: los equipos no pueden entrar al panel.",
          "No hay usuarios ni contraseñas propias: la identidad la da Google Workspace.",
          "Lo que puede hacer cada persona dentro del panel lo define su rol.",
        ],
        en: [
          "It is a separate entry from the app's: teams cannot get into the panel.",
          "There are no usernames or passwords of our own: identity comes from Google Workspace.",
          "What each person can do inside the panel depends on their role.",
        ],
        pt: [
          "É uma entrada separada da do app: as equipes não conseguem entrar no painel.",
          "Não há usuários nem senhas próprios: a identidade vem do Google Workspace.",
          "O que cada pessoa pode fazer dentro do painel depende do papel dela.",
        ],
      },
    }),
    service({
      id: "login-app",
      x: 250,
      y: 500,
      width: 190,
      logos: [logo("identity-aware-proxy")],
      title: { es: "Login de Google", en: "Google sign-in", pt: "Login do Google" },
      subtitle: { es: "IAP · app de operación", en: "IAP · operations app", pt: "IAP · app de operação" },
      description: {
        es: "Identity-Aware Proxy de la app de operación. Valida la cuenta de Google de Monks antes de que el pedido llegue a la app y deja pasar solo a las cuentas autorizadas de los equipos.",
        en: "Identity-Aware Proxy for the operations app. It checks the Monks Google account before the request reaches the app and only lets authorized team accounts through.",
        pt: "Identity-Aware Proxy do app de operação. Valida a conta Google da Monks antes de o pedido chegar ao app e só deixa passar as contas autorizadas das equipes.",
      },
      details: {
        es: [
          "Es un acceso separado del del panel, con su propia política.",
          "El acceso a cada cliente se valida después, con las membresías de Firestore.",
        ],
        en: [
          "It is a separate entry from the panel's, with its own policy.",
          "Access to each client is checked afterwards, against the Firestore memberships.",
        ],
        pt: [
          "É uma entrada separada da do painel, com política própria.",
          "O acesso a cada cliente é validado depois, com as associações do Firestore.",
        ],
      },
    }),
    service({
      id: "admins",
      x: 0,
      y: 44,
      height: ACTOR_HEIGHT,
      icon: UserIcon,
      title: { es: "Admins de plataforma", en: "Platform admins", pt: "Admins da plataforma" },
      subtitle: { es: "Perfil técnico", en: "Technical profile", pt: "Perfil técnico" },
      roleTone: "admin",
      description: {
        es: "Rol técnico, de desarrollo. Despliegan clientes nuevos desde el plano de control y asignan un Client Manager a cada cliente.",
        en: "Technical, development role. They deploy new clients from the control plane and assign a Client Manager to each client.",
        pt: "Função técnica, de desenvolvimento. Implantam novos clientes pelo plano de controle e atribuem um Client Manager a cada cliente.",
      },
    }),
    service({
      id: "client-managers",
      x: 0,
      y: 174,
      height: ACTOR_HEIGHT,
      icon: UserIcon,
      title: same("Client Managers"),
      subtitle: {
        es: "Asignados por cliente",
        en: "Assigned per client",
        pt: "Atribuídos por cliente",
      },
      roleTone: "client-manager",
      description: {
        es: "Configuran el cliente ya desplegado: quién tiene acceso, la configuración general, los canales de alerta y la conexión de las cuentas de las plataformas de medios.",
        en: "They configure the deployed client: who has access, the general settings, the alert channels and the connection to the media platform accounts.",
        pt: "Configuram o cliente já implantado: quem tem acesso, a configuração geral, os canais de alerta e a conexão das contas das plataformas de mídia.",
      },
    }),
    service({
      id: "teams",
      x: 0,
      y: 494,
      width: 210,
      height: ACTOR_HEIGHT,
      icon: UserGroupIcon,
      title: { es: "Equipos de Monks", en: "Monks teams", pt: "Equipes da Monks" },
      subtitle: {
        es: "Lead, operador o lectura",
        en: "Lead, operator or viewer",
        pt: "Lead, operador ou leitura",
      },
      roleTone: "team",
      description: {
        es: "Los equipos internos entran directo a la app Media OS, eligen el cliente para el que van a operar y solo ven sus datos. No acceden al plano de control.",
        en: "Internal teams go straight to the Media OS app, pick the client they will work on and only see that client's data. They have no access to the control plane.",
        pt: "As equipes internas entram direto no app Media OS, escolhem o cliente com o qual vão operar e só veem os dados dele. Não acessam o plano de controle.",
      },
    }),
    service({
      id: "client-provisioning",
      x: 500,
      y: 50,
      width: 230,
      logos: [logo("cloud-run")],
      title: {
        es: "Alta y baja de clientes",
        en: "Client onboarding",
        pt: "Cadastro de clientes",
      },
      subtitle: {
        es: "Panel · solo admins",
        en: "Panel · admins only",
        pt: "Painel · só admins",
      },
      description: {
        es: "Sección del panel donde los admins despliegan clientes nuevos y les asignan un Client Manager.",
        en: "Panel section where admins deploy new clients and assign them a Client Manager.",
        pt: "Seção do painel onde os admins implantam novos clientes e atribuem a eles um Client Manager.",
      },
      details: {
        es: [
          "También muestra los costos de todos los clientes, actualizados al día.",
          "Servicio de Cloud Run propio del plano de control, separado de la app de los equipos.",
          "Solo entran cuentas de Google de Monks, validadas por IAP.",
        ],
        en: [
          "It also shows the costs of every client, updated daily.",
          "A Cloud Run service of its own in the control plane, separate from the teams' app.",
          "Only Monks Google accounts get in, checked by IAP.",
        ],
        pt: [
          "Também mostra os custos de todos os clientes, atualizados diariamente.",
          "Serviço de Cloud Run próprio do plano de controle, separado do app das equipes.",
          "Só entram contas Google da Monks, validadas pelo IAP.",
        ],
      },
    }),
    service({
      id: "client-settings",
      x: 500,
      y: 180,
      width: 230,
      logos: [logo("cloud-run")],
      title: {
        es: "Configuración del cliente",
        en: "Client settings",
        pt: "Configuração do cliente",
      },
      subtitle: {
        es: "Panel · Client Managers",
        en: "Panel · Client Managers",
        pt: "Painel · Client Managers",
      },
      description: {
        es: "Sección del panel donde cada Client Manager configura su cliente.",
        en: "Panel section where each Client Manager configures their client.",
        pt: "Seção do painel onde cada Client Manager configura seu cliente.",
      },
      details: {
        es: [
          "Quién tiene acceso al cliente y con qué rol.",
          "Configuración general y canales de alerta (Slack y Gmail).",
          "Conexión de las cuentas de las plataformas por OAuth.",
          "Costos de su cliente, actualizados al día.",
        ],
        en: [
          "Who has access to the client and with which role.",
          "General settings and alert channels (Slack and Gmail).",
          "Connection to the platform accounts via OAuth.",
          "Costs of their client, updated daily.",
        ],
        pt: [
          "Quem tem acesso ao cliente e com qual papel.",
          "Configuração geral e canais de alerta (Slack e Gmail).",
          "Conexão das contas das plataformas via OAuth.",
          "Custos do seu cliente, atualizados diariamente.",
        ],
      },
    }),
    service({
      id: "control-config",
      x: 500,
      y: 300,
      width: 230,
      logos: [logo("firestore")],
      title: same("Firestore"),
      subtitle: {
        es: "Clientes y configuración",
        en: "Clients and settings",
        pt: "Clientes e configuração",
      },
      description: {
        es: "Base del plano de control. Solo guarda configuración, así que alcanza con Firestore: sin instancia encendida y con costo fijo casi nulo.",
        en: "Control plane database. It only stores configuration, so Firestore is enough: no running instance and almost no fixed cost.",
        pt: "Banco do plano de controle. Só guarda configuração, então Firestore basta: sem instância ligada e com custo fixo quase nulo.",
      },
      details: {
        es: [
          "Clientes y estado del alta.",
          "Configuración de cada cliente y sus canales de alerta.",
          "Membresías y asignación de Client Managers.",
          "Metadata de los tokens y audit log de los cambios de permisos y de configuración.",
          "Escriben el panel y el provisioner; la app y el orquestador solo leen.",
        ],
        en: [
          "Clients and onboarding status.",
          "Each client's settings and alert channels.",
          "Memberships and Client Manager assignments.",
          "Token metadata and an audit log of permission and settings changes.",
          "The panel and the provisioner write; the app and the orchestrator only read.",
        ],
        pt: [
          "Clientes e status do cadastro.",
          "Configuração de cada cliente e seus canais de alerta.",
          "Associações e atribuição de Client Managers.",
          "Metadados dos tokens e audit log das alterações de permissões e de configuração.",
          "O painel e o provisioner escrevem; o app e o orquestrador só leem.",
        ],
      },
    }),
    service({
      id: "provisioner",
      x: 790,
      y: 50,
      width: 220,
      logos: [logo("cloud-build")],
      title: same("Provisioner"),
      subtitle: {
        es: "Automatización de recursos",
        en: "Resource automation",
        pt: "Automação de recursos",
      },
      description: {
        es: "Crea de forma automatizada los recursos de cada cliente.",
        en: "Creates each client's resources automatically.",
        pt: "Cria de forma automatizada os recursos de cada cliente.",
      },
      details: {
        es: [
          "Da a la app de operación permiso de lectura sobre el dataset del cliente nuevo, nunca a nivel proyecto.",
          "Usa una cuenta de servicio separada de la app, porque puede crear cuentas de servicio y asignar permisos.",
          "El panel solo dispara el pipeline.",
        ],
        en: [
          "Grants the operations app read access to the new client's dataset, never at the project level.",
          "Uses a service account separate from the app's, because it can create service accounts and grant permissions.",
          "The panel only triggers the pipeline.",
        ],
        pt: [
          "Dá ao app de operação permissão de leitura sobre o dataset do novo cliente, nunca no nível do projeto.",
          "Usa uma conta de serviço separada da do app, porque pode criar contas de serviço e atribuir permissões.",
          "O painel só dispara o pipeline.",
        ],
      },
    }),
    service({
      id: "orchestrator",
      x: 790,
      y: 300,
      width: 210,
      logos: [logo("cloud-scheduler"), logo("cloud-tasks")],
      title: { es: "Orquestador", en: "Orchestrator", pt: "Orquestrador" },
      subtitle: {
        es: "Scheduler y Tasks",
        en: "Scheduler and Tasks",
        pt: "Scheduler e Tasks",
      },
      description: {
        es: "Dispara el worker de cada cliente: por calendario, según la configuración guardada en Firestore, y cuando la app encola una acción.",
        en: "Triggers each client's worker: on a schedule, based on the settings stored in Firestore, and when the app queues an action.",
        pt: "Dispara o worker de cada cliente: por agendamento, conforme a configuração salva no Firestore, e quando o app enfileira uma ação.",
      },
      details: {
        es: [
          "Ejemplos de acciones: enviar una campaña o refrescar los datos de un cliente.",
          "Limita la concurrencia por cliente para repartir las cuotas compartidas.",
        ],
        en: [
          "Example actions: deploying a campaign or refreshing a client's data.",
          "Limits concurrency per client to share the common quotas.",
        ],
        pt: [
          "Exemplos de ações: enviar uma campanha ou atualizar os dados de um cliente.",
          "Limita a concorrência por cliente para dividir as cotas compartilhadas.",
        ],
      },
    }),
    service({
      id: "operation-app",
      x: 500,
      y: 500,
      width: 230,
      logos: [logo("cloud-run")],
      title: { es: "App de operación", en: "Operations app", pt: "App de operação" },
      subtitle: {
        es: "Cloud Run · compartida",
        en: "Cloud Run · shared",
        pt: "Cloud Run · compartilhado",
      },
      description: {
        es: "La app que usan los equipos para operar. Es un servicio separado del panel y compartido por todos los clientes. Al elegir un cliente, toma los datos de su dataset.",
        en: "The app teams use to operate. It is a service separate from the panel and shared by all clients. When a client is picked, it reads the data from that client's dataset.",
        pt: "O app que as equipes usam para operar. É um serviço separado do painel e compartilhado por todos os clientes. Ao escolher um cliente, lê os dados do dataset dele.",
      },
      details: {
        es: [
          "Tiene permiso de lectura sobre todos los datasets, pero una capa única de acceso a datos exige el cliente seleccionado y valida la membresía antes de cada consulta.",
          "No lee tokens ni llama a las plataformas: encola acciones para que las ejecute el worker del cliente.",
          "Lee la configuración y las membresías de Firestore, sin poder modificarlas.",
          "Solo entran cuentas de Google de Monks, validadas por IAP.",
        ],
        en: [
          "It can read every dataset, but a single data access layer requires the selected client and checks the membership before each query.",
          "It does not read tokens or call the platforms: it queues actions for the client's worker to run.",
          "It reads settings and memberships from Firestore, with no permission to change them.",
          "Only Monks Google accounts get in, checked by IAP.",
        ],
        pt: [
          "Tem permissão de leitura sobre todos os datasets, mas uma camada única de acesso a dados exige o cliente selecionado e valida a associação antes de cada consulta.",
          "Não lê tokens nem chama as plataformas: enfileira ações para que o worker do cliente as execute.",
          "Lê a configuração e as associações do Firestore, sem poder alterá-las.",
          "Só entram contas Google da Monks, validadas pelo IAP.",
        ],
      },
    }),
    service({
      id: "brief-module",
      x: 500,
      y: 610,
      width: 240,
      icon: DocumentTextIcon,
      title: { es: "Módulo de briefs", en: "Briefs module", pt: "Módulo de briefs" },
      subtitle: {
        es: "Carga de briefs a implementar",
        en: "Upload of briefs to implement",
        pt: "Envio de briefs a implementar",
      },
      description: {
        es: "Módulo propio de la app donde los equipos cargan los briefs a implementar. Reemplaza la dependencia del OSS de cada cliente.",
        en: "The app's own module where teams upload the briefs to implement. It removes the dependency on each client's OSS.",
        pt: "Módulo próprio do app onde as equipes enviam os briefs a implementar. Substitui a dependência do OSS de cada cliente.",
      },
    }),
    service({
      id: "app-database",
      x: 790,
      y: 630,
      width: 220,
      logos: [logo("cloud-sql")],
      title: { es: "Datos operativos", en: "Operational data", pt: "Dados operacionais" },
      subtitle: {
        es: "Briefs, campañas, alertas",
        en: "Briefs, campaigns, alerts",
        pt: "Briefs, campanhas, alertas",
      },
      description: {
        es: "Base de la app Media OS con el estado operativo que la app lee y escribe al instante. Es compartida y separa los datos por cliente.",
        en: "Media OS app database with the operational state the app reads and writes instantly. It is shared and keeps data separated by client.",
        pt: "Banco do app Media OS com o estado operacional que o app lê e escreve na hora. É compartilhado e separa os dados por cliente.",
      },
      details: {
        es: [
          "Briefs cargados y sus documentos procesados, que se usan para implementar las campañas.",
          "Campañas en curso y su configuración de envío.",
          "Alertas y su estado.",
          "Ejecuciones de los workers.",
          "El registro de actividad de las personas, que tiene su propio nodo.",
        ],
        en: [
          "Uploaded briefs and their processed documents, used to implement the campaigns.",
          "Running campaigns and their deployment settings.",
          "Alerts and their status.",
          "Worker runs.",
          "The people's activity log, which has its own node.",
        ],
        pt: [
          "Briefs enviados e seus documentos processados, usados para implementar as campanhas.",
          "Campanhas em andamento e sua configuração de envio.",
          "Alertas e seu status.",
          "Execuções dos workers.",
          "O registro de atividade das pessoas, que tem seu próprio nó.",
        ],
      },
    }),
    service({
      id: "activity-log",
      x: 790,
      y: 710,
      width: 210,
      icon: ClipboardDocumentListIcon,
      title: { es: "Registro de actividad", en: "Activity log", pt: "Registro de atividade" },
      subtitle: {
        es: "Quién hizo qué y cuándo",
        en: "Who did what and when",
        pt: "Quem fez o quê e quando",
      },
      description: {
        es: "Cada brief cargado, campaña enviada o cambio hecho en la app queda registrado con su autor, el cliente y la fecha. Se guarda en el Cloud SQL de la app y no se puede editar desde la interfaz.",
        en: "Every brief uploaded, campaign sent or change made in the app is recorded with its author, the client and the date. It is stored in the app's Cloud SQL and cannot be edited from the interface.",
        pt: "Cada brief carregado, campanha enviada ou alteração feita no app fica registrado com seu autor, o cliente e a data. É guardado no Cloud SQL do app e não pode ser editado pela interface.",
      },
      details: {
        es: [
          "Lo escribe la app de operación en cada acción de una persona; los workers suman sus ejecuciones.",
          "Los equipos y los Client Managers lo consultan para su cliente; los admins, para todos.",
          "Los cambios de permisos y de configuración del plano de control van aparte, en el audit log de Firestore.",
        ],
        en: [
          "The operations app writes it on every action by a person; the workers add their runs.",
          "Teams and Client Managers can query it for their client; admins, for all clients.",
          "Permission and settings changes in the control plane go separately, in the Firestore audit log.",
        ],
        pt: [
          "O app de operação o escreve a cada ação de uma pessoa; os workers somam suas execuções.",
          "As equipes e os Client Managers o consultam para o cliente deles; os admins, para todos.",
          "As alterações de permissões e de configuração do plano de controle vão à parte, no audit log do Firestore.",
        ],
      },
    }),
    service({
      id: "client-sa",
      x: 1110,
      y: 150,
      width: 200,
      logos: [logo("iam")],
      title: { es: "Cuenta de servicio", en: "Service account", pt: "Conta de serviço" },
      subtitle: {
        es: "Identidad del cliente",
        en: "Client identity",
        pt: "Identidade do cliente",
      },
      description: {
        es: "Identidad del cliente. Es la única que puede leer los tokens del cliente, escribir en su dataset y modificar o borrar archivos de su bucket.",
        en: "The client's identity. It is the only one that can read the client's tokens, write to its dataset, and modify or delete files in its bucket.",
        pt: "Identidade do cliente. É a única que pode ler os tokens do cliente, escrever no seu dataset e modificar ou apagar arquivos do seu bucket.",
      },
    }),
    service({
      id: "client-worker",
      x: 1110,
      y: 320,
      width: 200,
      logos: [logo("cloud-run")],
      title: { es: "Worker del cliente", en: "Client worker", pt: "Worker do cliente" },
      subtitle: same("Cloud Run Job"),
      description: {
        es: "Es lo único que toca las plataformas y los tokens del cliente. Corre con la cuenta de servicio de su cliente.",
        en: "The only component that touches the platforms and the client's tokens. It runs as its client's service account.",
        pt: "É o único que toca as plataformas e os tokens do cliente. Roda com a conta de serviço do seu cliente.",
      },
      details: {
        es: [
          "Extrae los datos de performance de las plataformas.",
          "Envía las campañas que encola la app.",
          "Registra sus ejecuciones en el Cloud SQL de la app.",
          "Hay uno por cliente, con la misma imagen, para atribuir el costo con la etiqueta del cliente.",
        ],
        en: [
          "Pulls performance data from the platforms.",
          "Deploys the campaigns the app queues.",
          "Logs its runs in the app's Cloud SQL.",
          "There is one per client, with the same image, so cost can be attributed with the client label.",
        ],
        pt: [
          "Extrai os dados de performance das plataformas.",
          "Envia as campanhas que o app enfileira.",
          "Registra suas execuções no Cloud SQL do app.",
          "Há um por cliente, com a mesma imagem, para atribuir o custo com o rótulo do cliente.",
        ],
      },
    }),
    service({
      id: "client-dataset",
      x: 1350,
      y: 50,
      width: 220,
      logos: [logo("bigquery")],
      title: {
        es: "Performance e historial",
        en: "Performance and history",
        pt: "Performance e histórico",
      },
      subtitle: {
        es: "BigQuery · métricas",
        en: "BigQuery · metrics",
        pt: "BigQuery · métricas",
      },
      description: {
        es: "Dataset de BigQuery con los datos de análisis de un solo cliente: volumen e historia. Escribe solo el worker del cliente; la app lo lee cuando el usuario elige ese cliente.",
        en: "BigQuery dataset with a single client's analytics data: volume and history. Only the client's worker writes to it; the app reads it when the user picks that client.",
        pt: "Dataset do BigQuery com os dados de análise de um único cliente: volume e histórico. Só o worker do cliente escreve nele; o app o lê quando o usuário escolhe esse cliente.",
      },
      details: {
        es: [
          "Métricas de performance que los workers extraen de las plataformas, por día y por campaña, grupo y anuncio.",
          "Datos crudos de cada extracción, para reprocesar o auditar.",
          "Series históricas para comparar contra el plan, detectar desvíos y alimentar los análisis con LLM.",
        ],
        en: [
          "Performance metrics the workers pull from the platforms, by day and by campaign, ad group and ad.",
          "Raw data from each pull, for reprocessing or auditing.",
          "Historical series to compare against the plan, detect deviations and feed the LLM analyses.",
        ],
        pt: [
          "Métricas de performance que os workers extraem das plataformas, por dia e por campanha, grupo e anúncio.",
          "Dados brutos de cada extração, para reprocessar ou auditar.",
          "Séries históricas para comparar com o plano, detectar desvios e alimentar as análises com LLM.",
        ],
      },
    }),
    service({
      id: "client-bucket",
      x: 1350,
      y: 150,
      logos: [logo("cloud-storage")],
      title: { es: "Archivos del cliente", en: "Client files", pt: "Arquivos do cliente" },
      subtitle: {
        es: "Bucket de Cloud Storage",
        en: "Cloud Storage bucket",
        pt: "Bucket do Cloud Storage",
      },
      description: {
        es: "Bucket de Cloud Storage del cliente. Lleva la etiqueta del cliente para atribuir el costo.",
        en: "The client's Cloud Storage bucket. It carries the client label so cost can be attributed.",
        pt: "Bucket do Cloud Storage do cliente. Leva o rótulo do cliente para atribuir o custo.",
      },
      details: {
        es: [
          "Guarda los creativos y los documentos de los briefs, con todas sus versiones.",
          "La app de operación solo puede crear y leer archivos (Storage Object Creator y Storage Object Viewer). No puede modificarlos ni borrarlos, así que el historial de cada creativo queda completo.",
          "Cada versión de un archivo es un objeto nuevo en una ruta que no se reutiliza.",
          "El worker lee los archivos para enviarlos a las plataformas con URLs firmadas.",
        ],
        en: [
          "Stores creatives and brief documents, with all their versions.",
          "The operations app can only create and read files (Storage Object Creator and Storage Object Viewer). It cannot modify or delete them, so each creative keeps its full history.",
          "Each version of a file is a new object at a path that is never reused.",
          "The worker reads the files to send them to the platforms with signed URLs.",
        ],
        pt: [
          "Guarda os criativos e os documentos dos briefs, com todas as suas versões.",
          "O app de operação só pode criar e ler arquivos (Storage Object Creator e Storage Object Viewer). Não pode modificá-los nem apagá-los, então o histórico de cada criativo fica completo.",
          "Cada versão de um arquivo é um objeto novo em um caminho que não é reutilizado.",
          "O worker lê os arquivos para enviá-los às plataformas com URLs assinadas.",
        ],
      },
    }),
    service({
      id: "client-secrets",
      x: 1350,
      y: 250,
      logos: [logo("secret-manager")],
      title: { es: "Tokens del cliente", en: "Client tokens", pt: "Tokens do cliente" },
      subtitle: same("Secret Manager"),
      description: {
        es: "Las credenciales de cada plataforma del cliente y sus refresh tokens. Solo los puede leer la cuenta de servicio de ese cliente.",
        en: "The client's credentials for each platform and their refresh tokens. Only that client's service account can read them.",
        pt: "As credenciais de cada plataforma do cliente e seus refresh tokens. Só a conta de serviço desse cliente pode lê-los.",
      },
    }),
    service({
      id: "media-platforms",
      x: 1640,
      y: 300,
      width: 200,
      height: 84,
      logos: MEDIA_PLATFORM_LOGOS,
      title: {
        es: "Plataformas de medios",
        en: "Media platforms",
        pt: "Plataformas de mídia",
      },
      subtitle: {
        es: "Y más por sumar",
        en: "And more to add",
        pt: "E mais por adicionar",
      },
      description: {
        es: "APIs de las plataformas de medios. Solo las llama el worker, con los tokens del cliente: para extraer datos y para enviar campañas. Hoy son Google Ads, Meta, TikTok y DV360, y se pueden agregar más.",
        en: "Media platform APIs. Only the worker calls them, with the client's tokens: to pull data and to deploy campaigns. Today they are Google Ads, Meta, TikTok and DV360, and more can be added.",
        pt: "APIs das plataformas de mídia. Só o worker as chama, com os tokens do cliente: para extrair dados e enviar campanhas. Hoje são Google Ads, Meta, TikTok e DV360, e podem-se adicionar mais.",
      },
      details: {
        es: [
          "Sumar una plataforma nueva es agregar su conector al worker, con sus credenciales por cliente en Secret Manager.",
          "El panel, la app, los permisos y el costo por cliente no cambian.",
        ],
        en: [
          "Adding a platform means adding its connector to the worker, with its per-client credentials in Secret Manager.",
          "The panel, the app, permissions and per-client cost do not change.",
        ],
        pt: [
          "Adicionar uma plataforma é incluir seu conector no worker, com as credenciais por cliente no Secret Manager.",
          "O painel, o app, as permissões e o custo por cliente não mudam.",
        ],
      },
    }),
    service({
      id: "alert-evaluation",
      x: 1110,
      y: 620,
      logos: [logo("cloud-run")],
      title: {
        es: "Evaluación de alertas",
        en: "Alert evaluation",
        pt: "Avaliação de alertas",
      },
      subtitle: {
        es: "Job por cliente",
        en: "Job per client",
        pt: "Job por cliente",
      },
      description: {
        es: "Compara las campañas planificadas con las que están corriendo y detecta desvíos. Hay una por cliente y corre con la cuenta de servicio de ese cliente.",
        en: "Compares planned campaigns with the ones running and detects deviations. There is one per client and it runs as that client's service account.",
        pt: "Compara as campanhas planejadas com as que estão rodando e detecta desvios. Há uma por cliente e roda com a conta de serviço desse cliente.",
      },
      details: {
        es: [
          "Lee las campañas activas del BigQuery del cliente y las planificadas de Cloud SQL.",
          "Le pasa los datos a los modelos y recibe el resultado.",
          "Guarda las alertas en Cloud SQL, donde la app las muestra en la plataforma del cliente.",
          "Envía las alertas por Slack y Gmail a los canales que configuró el Client Manager.",
          "Algunos procesos corren por calendario y otros a pedido.",
        ],
        en: [
          "Reads active campaigns from the client's BigQuery and planned ones from Cloud SQL.",
          "Passes the data to the models and gets the result back.",
          "Stores alerts in Cloud SQL, where the app shows them on the client's platform.",
          "Sends alerts via Slack and Gmail to the channels the Client Manager configured.",
          "Some processes run on a schedule and others on demand.",
        ],
        pt: [
          "Lê as campanhas ativas do BigQuery do cliente e as planejadas do Cloud SQL.",
          "Passa os dados para os modelos e recebe o resultado.",
          "Salva os alertas no Cloud SQL, onde o app os mostra na plataforma do cliente.",
          "Envia os alertas por Slack e Gmail para os canais que o Client Manager configurou.",
          "Alguns processos rodam por agendamento e outros sob demanda.",
        ],
      },
    }),
    service({
      id: "alert-models",
      x: 1350,
      y: 620,
      width: 210,
      logos: [logo("cloud-run"), logo("vertex-ai")],
      title: { es: "Modelos", en: "Models", pt: "Modelos" },
      subtitle: {
        es: "Cloud Run y Vertex AI",
        en: "Cloud Run, Vertex AI",
        pt: "Cloud Run e Vertex AI",
      },
      description: {
        es: "Servicios de Cloud Run y modelos de Vertex AI que analizan los datos de cada evaluación. Son compartidos y no acceden a datos: reciben lo que tienen que analizar y devuelven el resultado.",
        en: "Cloud Run services and Vertex AI models that analyze the data of each evaluation. They are shared and have no data access: they receive what they need to analyze and return the result.",
        pt: "Serviços de Cloud Run e modelos de Vertex AI que analisam os dados de cada avaliação. São compartilhados e não acessam dados: recebem o que precisam analisar e devolvem o resultado.",
      },
      details: {
        es: ["Su costo se reparte entre los clientes con la tabla de uso."],
        en: ["Their cost is split among clients using the usage table."],
        pt: ["Seu custo é dividido entre os clientes com a tabela de uso."],
      },
    }),
    service({
      id: "alert-notifications",
      x: 1350,
      y: 720,
      logos: [logo("slack"), logo("gmail")],
      title: { es: "Notificaciones", en: "Notifications", pt: "Notificações" },
      subtitle: { es: "Slack y Gmail", en: "Slack and Gmail", pt: "Slack e Gmail" },
      description: {
        es: "Canales por los que llegan las alertas a los equipos de cada cliente.",
        en: "Channels through which alerts reach each client's teams.",
        pt: "Canais pelos quais os alertas chegam às equipes de cada cliente.",
      },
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
      label: { es: "dispara", en: "triggers", pt: "dispara" },
    },
    {
      id: "provisioning-settings",
      source: "client-provisioning",
      from: "bottom",
      target: "client-settings",
      to: "top",
      label: {
        es: "asigna Client Manager",
        en: "assigns Client Manager",
        pt: "atribui Client Manager",
      },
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
      label: { es: "solo lectura", en: "read-only", pt: "só leitura" },
    },
    {
      id: "operation-orchestrator",
      source: "operation-app",
      from: "top-right",
      target: "orchestrator",
      to: "bottom",
      label: { es: "encola acciones", en: "queues actions", pt: "enfileira ações" },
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
      label: same("briefs"),
    },
    {
      id: "database-activity",
      source: "app-database",
      from: "bottom",
      target: "activity-log",
      to: "top",
      label: { es: "registra", en: "records", pt: "registra" },
    },
    {
      id: "operation-dataset",
      source: "operation-app",
      from: "right",
      target: "client-resources",
      to: "bottom-left",
      label: {
        es: "lee el dataset del cliente elegido",
        en: "reads the selected client's dataset",
        pt: "lê o dataset do cliente escolhido",
      },
    },
    {
      id: "provisioner-resources",
      source: "provisioner",
      from: "right",
      target: "client-resources",
      to: "left",
      label: { es: "crea recursos", en: "creates resources", pt: "cria recursos" },
      stepPosition: 0.75,
    },
    {
      id: "orchestrator-worker",
      source: "orchestrator",
      from: "right",
      target: "client-worker",
      to: "left",
      label: { es: "ejecuta", en: "runs", pt: "executa" },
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
      label: { es: "campañas activas", en: "active campaigns", pt: "campanhas ativas" },
      stepPosition: 0.75,
    },
    {
      id: "alerts-database",
      source: "alert-evaluation",
      from: "left-lo",
      target: "app-database",
      to: "right",
      direction: "two-way",
      label: { es: "plan y alertas", en: "plan and alerts", pt: "plano e alertas" },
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
      label: { es: "corre con", en: "runs as", pt: "roda com" },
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
      label: {
        es: "extrae y envía campañas",
        en: "pulls data and deploys campaigns",
        pt: "extrai e envia campanhas",
      },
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
      title: { es: "Administradores", en: "Administrators", pt: "Administradores" },
      subtitle: { es: "Plataforma y cada cliente", en: "Platform and each client", pt: "Plataforma e cada cliente" },
      description: {
        es: "Quienes dan de alta a los clientes nuevos y los configuran: quién tiene acceso, qué alertas reciben y qué cuentas de medios se conectan.",
        en: "The people who onboard new clients and configure them: who has access, which alerts they get and which media accounts are connected.",
        pt: "Quem cadastra os novos clientes e os configura: quem tem acesso, quais alertas recebem e quais contas de mídia são conectadas.",
      },
      roleTone: "admin",
    }),
    service({
      id: "teams",
      x: 0,
      y: 250,
      width: 210,
      height: ACTOR_HEIGHT,
      icon: UserGroupIcon,
      title: { es: "Equipos de medios", en: "Media teams", pt: "Equipes de mídia" },
      subtitle: { es: "Operan cada cliente", en: "They operate each client", pt: "Operam cada cliente" },
      description: {
        es: "Las personas de Monks que cargan los briefs y operan las campañas del cliente que eligen. Solo ven los datos de los clientes a los que tienen acceso.",
        en: "The Monks people who upload briefs and run the campaigns of the client they pick. They only see the data of the clients they have access to.",
        pt: "As pessoas da Monks que carregam os briefs e operam as campanhas do cliente que escolhem. Só veem os dados dos clientes aos quais têm acesso.",
      },
      roleTone: "team",
    }),
    service({
      id: "access",
      x: 250,
      y: 145,
      width: 190,
      icon: ShieldCheckIcon,
      title: { es: "Acceso con Google", en: "Google sign-in", pt: "Acesso com Google" },
      subtitle: { es: "Cuenta de Monks", en: "Monks account", pt: "Conta da Monks" },
      description: {
        es: "Todas las personas entran con su cuenta de Google de Monks. Nadie necesita usuarios ni contraseñas nuevas, y solo pasan las cuentas autorizadas.",
        en: "Everyone signs in with their Monks Google account. Nobody needs new usernames or passwords, and only authorized accounts get through.",
        pt: "Todas as pessoas entram com a conta Google da Monks. Ninguém precisa de novos usuários nem senhas, e só passam as contas autorizadas.",
      },
    }),
    service({
      id: "panel",
      x: 500,
      y: 40,
      width: 220,
      height: ACTOR_HEIGHT,
      icon: Cog6ToothIcon,
      title: { es: "Panel de administración", en: "Admin panel", pt: "Painel de administração" },
      subtitle: { es: "Clientes, accesos y costos", en: "Clients, access and costs", pt: "Clientes, acessos e custos" },
      description: {
        es: "Donde los administradores dan de alta clientes, definen quién accede a cada uno y ven cuánto cuesta operar cada cliente.",
        en: "Where administrators onboard clients, define who can access each one and see how much it costs to run each client.",
        pt: "Onde os administradores cadastram clientes, definem quem acessa cada um e veem quanto custa operar cada cliente.",
      },
    }),
    service({
      id: "app",
      x: 500,
      y: 250,
      width: 230,
      height: ACTOR_HEIGHT,
      icon: Squares2X2Icon,
      title: { es: "Aplicación de medios", en: "Media app", pt: "Aplicação de mídia" },
      subtitle: { es: "Briefs, campañas y alertas", en: "Briefs, campaigns and alerts", pt: "Briefs, campanhas e alertas" },
      description: {
        es: "Donde los equipos cargan los briefs, preparan y envían las campañas y ven los resultados y las alertas de su cliente. Es la misma aplicación para todos los clientes.",
        en: "Where teams upload briefs, prepare and send campaigns, and see their client's results and alerts. It is the same app for every client.",
        pt: "Onde as equipes carregam os briefs, preparam e enviam as campanhas e veem os resultados e os alertas do cliente. É o mesmo aplicativo para todos os clientes.",
      },
    }),
    service({
      id: "activity",
      x: 500,
      y: 380,
      width: 210,
      icon: ClipboardDocumentListIcon,
      title: { es: "Registro de actividad", en: "Activity log", pt: "Registro de atividade" },
      subtitle: { es: "Quién hizo qué y cuándo", en: "Who did what and when", pt: "Quem fez o quê e quando" },
      description: {
        es: "Cada brief, envío y cambio queda registrado con su autor, el cliente y la fecha, para poder auditarlo después.",
        en: "Every brief, deployment and change is recorded with its author, the client and the date, so it can be audited later.",
        pt: "Cada brief, envio e alteração fica registrado com seu autor, o cliente e a data, para poder ser auditado depois.",
      },
    }),
    service({
      id: "client-space",
      x: 790,
      y: 40,
      width: 230,
      height: ACTOR_HEIGHT,
      icon: CircleStackIcon,
      title: { es: "Espacio de cada cliente", en: "Each client's space", pt: "Espaço de cada cliente" },
      subtitle: { es: "Datos y credenciales propios", en: "Own data and credentials", pt: "Dados e credenciais próprios" },
      description: {
        es: "Cada cliente tiene sus propios datos, archivos y credenciales de las plataformas, separados de los de los demás clientes.",
        en: "Each client has its own data, files and platform credentials, separate from those of other clients.",
        pt: "Cada cliente tem seus próprios dados, arquivos e credenciais das plataformas, separados dos dos demais clientes.",
      },
    }),
    service({
      id: "automation",
      x: 790,
      y: 145,
      width: 250,
      height: ACTOR_HEIGHT,
      icon: ArrowPathIcon,
      title: { es: "Automatización por cliente", en: "Per-client automation", pt: "Automação por cliente" },
      subtitle: { es: "Trae datos y envía campañas", en: "Pulls data and sends campaigns", pt: "Traz dados e envia campanhas" },
      description: {
        es: "Un proceso automático por cliente. Es el único que habla con las plataformas de medios: trae los resultados y envía las campañas que preparan los equipos.",
        en: "One automated process per client. It is the only one that talks to the media platforms: it pulls results and sends the campaigns the teams prepare.",
        pt: "Um processo automático por cliente. É o único que fala com as plataformas de mídia: traz os resultados e envia as campanhas que as equipes preparam.",
      },
    }),
    service({
      id: "alerts",
      x: 790,
      y: 250,
      width: 210,
      height: ACTOR_HEIGHT,
      icon: BellAlertIcon,
      title: { es: "Alertas", en: "Alerts", pt: "Alertas" },
      subtitle: { es: "Avisan si algo se desvía", en: "They flag deviations", pt: "Avisam se algo desvia" },
      description: {
        es: "Compara lo planificado con lo que está corriendo y avisa cuando una campaña se desvía o deja de gastar. El aviso se ve en la aplicación y llega por Slack y por correo.",
        en: "Compares what was planned with what is running and warns when a campaign deviates or stops spending. The alert shows in the app and arrives by Slack and email.",
        pt: "Compara o planejado com o que está rodando e avisa quando uma campanha desvia ou para de gastar. O aviso aparece no app e chega por Slack e e-mail.",
      },
    }),
    service({
      id: "platforms",
      x: 1080,
      y: 145,
      width: 210,
      height: ACTOR_HEIGHT,
      icon: GlobeAltIcon,
      title: { es: "Plataformas de medios", en: "Media platforms", pt: "Plataformas de mídia" },
      subtitle: { es: "Y más por sumar", en: "And more to add", pt: "E mais por adicionar" },
      description: {
        es: "Hoy Google Ads, Meta, TikTok y DV360. Se pueden agregar más plataformas sin cambiar el resto de la solución.",
        en: "Today Google Ads, Meta, TikTok and DV360. More platforms can be added without changing the rest of the solution.",
        pt: "Hoje Google Ads, Meta, TikTok e DV360. Podem-se adicionar mais plataformas sem alterar o resto da solução.",
      },
    }),
  ],
  edges: [
    { id: "admins-access", source: "admins", from: "right", target: "access", to: "left-hi" },
    { id: "teams-access", source: "teams", from: "right", target: "access", to: "left-lo" },
    { id: "access-panel", source: "access", from: "right-hi", target: "panel", to: "left" },
    { id: "access-app", source: "access", from: "right-lo", target: "app", to: "left" },
    { id: "panel-space", source: "panel", from: "right", target: "client-space", to: "left", label: { es: "crea y configura", en: "creates and configures", pt: "cria e configura" } },
    { id: "app-automation", source: "app", from: "right-hi", target: "automation", to: "left", label: { es: "pide acciones", en: "requests actions", pt: "pede ações" } },
    { id: "app-alerts", source: "app", from: "right-lo", target: "alerts", to: "left" },
    { id: "app-activity", source: "app", from: "bottom", target: "activity", to: "top", label: { es: "registra", en: "records", pt: "registra" } },
    { id: "automation-platforms", source: "automation", from: "right", target: "platforms", to: "left", direction: "two-way", label: { es: "datos y campañas", en: "data and campaigns", pt: "dados e campanhas" } },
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
      title: { es: "Admin de plataforma", en: "Platform admin", pt: "Admin da plataforma" },
      subtitle: { es: "Perfil técnico", en: "Technical profile", pt: "Perfil técnico" },
      roleTone: "admin",
      description: {
        es: "Un admin de plataforma, con perfil técnico, crea el cliente desde el panel.",
        en: "A platform admin, with a technical profile, creates the client from the panel.",
        pt: "Um admin da plataforma, com perfil técnico, cria o cliente pelo painel.",
      },
    }),
    service({
      id: "admin-panel",
      x: 250,
      y: 100,
      width: 200,
      logos: [logo("cloud-run")],
      title: { es: "Alta de clientes", en: "Client onboarding", pt: "Cadastro de clientes" },
      subtitle: {
        es: "Panel · solo admins",
        en: "Panel · admins only",
        pt: "Painel · só admins",
      },
      description: {
        es: "El admin carga el cliente. Se guarda en Firestore como «En creación» y el panel encola el pedido de alta.",
        en: "The admin enters the client. It is saved in Firestore as “Creating” and the panel queues the onboarding request.",
        pt: "O admin cadastra o cliente. Ele é salvo no Firestore como “Criando” e o painel enfileira o pedido de cadastro.",
      },
    }),
    status({
      id: "status-provisioning",
      x: 510,
      y: 108,
      status: "provisioning",
      title: { es: "En creación", en: "Creating", pt: "Criando" },
      description: {
        es: "Estado del cliente desde que se carga hasta que la automatización termina de crear sus recursos.",
        en: "Client status from the moment it is entered until the automation finishes creating its resources.",
        pt: "Status do cliente desde o cadastro até a automação terminar de criar seus recursos.",
      },
    }),
    service({
      id: "request-queue",
      x: 750,
      y: 100,
      width: 200,
      logos: [logo("cloud-tasks")],
      title: { es: "Pedido encolado", en: "Queued request", pt: "Pedido enfileirado" },
      subtitle: {
        es: "Cliente, región y tier",
        en: "Client, region and tier",
        pt: "Cliente, região e tier",
      },
      description: {
        es: "El pedido lleva parámetros cerrados: identificador del cliente, región y tier. No acepta configuración libre.",
        en: "The request carries a fixed set of parameters: client identifier, region and tier. It does not accept free-form configuration.",
        pt: "O pedido leva parâmetros fechados: identificador do cliente, região e tier. Não aceita configuração livre.",
      },
    }),
    service({
      id: "provisioner",
      x: 1010,
      y: 100,
      width: 220,
      logos: [logo("cloud-build"), logo("terraform")],
      title: same("Provisioner"),
      subtitle: { es: "Crea los recursos", en: "Creates the resources", pt: "Cria os recursos" },
      description: {
        es: "Crea de forma automatizada los recursos del cliente (utilizando, por ejemplo, Terraform). Se puede reintentar sin duplicar nada.",
        en: "Creates the client's resources automatically (using Terraform, for example). It can be retried without duplicating anything.",
        pt: "Cria de forma automatizada os recursos do cliente (usando, por exemplo, Terraform). Pode ser repetido sem duplicar nada.",
      },
      details: {
        es: [
          "Su cuenta de servicio puede crear otras cuentas y asignar permisos; por eso está separada de la cuenta de la app.",
          "Fase inicial: el panel abre un pedido de cambio en el repositorio y la creación corre cuando se aprueba. Después se automatiza del todo.",
          "La baja de un cliente usa la misma automatización para eliminar sus recursos.",
          "Guarda un registro de lo que creó para cada cliente en un bucket de Cloud Storage, separado por cliente. Con ese registro, un reintento crea solo lo que falta, un release aplica solo las diferencias y una baja sabe qué eliminar.",
        ],
        en: [
          "Its service account can create other accounts and grant permissions; that is why it is separate from the app's account.",
          "Initial phase: the panel opens a change request in the repository and creation runs once it is approved. Later it becomes fully automated.",
          "Client offboarding uses the same automation to delete its resources.",
          "It keeps a record of what it created for each client in a Cloud Storage bucket, separated by client. With that record, a retry only creates what is missing, a release only applies the differences and an offboarding knows what to delete.",
        ],
        pt: [
          "Sua conta de serviço pode criar outras contas e atribuir permissões; por isso é separada da conta do app.",
          "Fase inicial: o painel abre um pedido de mudança no repositório e a criação roda quando é aprovado. Depois é totalmente automatizada.",
          "O descadastro de um cliente usa a mesma automação para excluir seus recursos.",
          "Guarda um registro do que criou para cada cliente em um bucket do Cloud Storage, separado por cliente. Com esse registro, uma nova tentativa cria só o que falta, um release aplica só as diferenças e um descadastro sabe o que excluir.",
        ],
      },
    }),
    status({
      id: "status-error",
      x: 1030,
      y: 0,
      status: "error",
      title: { es: "Con error", en: "Error", pt: "Erro" },
      description: {
        es: "Si la creación falla, el cliente queda «Con error» y se puede reintentar desde el panel. El pedido vuelve a la cola.",
        en: "If creation fails, the client is marked “Error” and can be retried from the panel. The request goes back to the queue.",
        pt: "Se a criação falhar, o cliente fica em “Erro” e é possível tentar de novo pelo painel. O pedido volta para a fila.",
      },
    }),
    service({
      id: "client-resources",
      x: 1005,
      y: 261,
      width: 230,
      height: 70,
      logos: CLIENT_RESOURCE_LOGOS,
      title: { es: "Recursos del cliente", en: "Client resources", pt: "Recursos do cliente" },
      description: {
        es: "Dataset, bucket, cuenta de servicio, secretos y Cloud Run Job del cliente, todos en el mismo proyecto de GCP.",
        en: "The client's dataset, bucket, service account, secrets and Cloud Run Job, all in the same GCP project.",
        pt: "Dataset, bucket, conta de serviço, segredos e Cloud Run Job do cliente, todos no mesmo projeto do GCP.",
      },
    }),
    service({
      id: "provisioning-outputs",
      x: 735,
      y: 270,
      width: 230,
      logos: [logo("firestore")],
      title: {
        es: "Resultado en Firestore",
        en: "Result in Firestore",
        pt: "Resultado no Firestore",
      },
      subtitle: {
        es: "Nombres de los recursos",
        en: "Names of the resources",
        pt: "Nomes dos recursos",
      },
      description: {
        es: "Los datos de los recursos creados se guardan en Firestore y el cliente pasa a «Activo».",
        en: "The data of the created resources is saved in Firestore and the client moves to “Active”.",
        pt: "Os dados dos recursos criados são salvos no Firestore e o cliente passa para “Ativo”.",
      },
    }),
    status({
      id: "status-active",
      x: 510,
      y: 278,
      status: "active",
      title: { es: "Activo", en: "Active", pt: "Ativo" },
      description: {
        es: "El cliente tiene sus recursos creados y ya puede operar.",
        en: "The client has its resources created and is ready to operate.",
        pt: "O cliente tem seus recursos criados e já pode operar.",
      },
    }),
    service({
      id: "creation-notification",
      x: 495,
      y: 380,
      logos: [logo("slack")],
      title: { es: "Notificaciones", en: "Notifications", pt: "Notificações" },
      subtitle: {
        es: "Aviso de cliente creado",
        en: "Client created notice",
        pt: "Aviso de cliente criado",
      },
      description: {
        es: "Cuando el cliente pasa a «Activo», se manda un aviso por Slack a quien corresponda para informar que el cliente ya está creado.",
        en: "When the client moves to “Active”, a Slack notice is sent to the right people to let them know the client has been created.",
        pt: "Quando o cliente passa para “Ativo”, um aviso é enviado por Slack a quem for necessário para informar que o cliente já foi criado.",
      },
    }),
    service({
      id: "manager-assignment",
      x: 230,
      y: 270,
      width: 220,
      icon: UserPlusIcon,
      title: {
        es: "Asigna Client Manager",
        en: "Assigns Client Manager",
        pt: "Atribui Client Manager",
      },
      subtitle: {
        es: "Lo hace el admin",
        en: "Done by the admin",
        pt: "Feito pelo admin",
      },
      description: {
        es: "Con el cliente activo, el admin le asigna un Client Manager.",
        en: "Once the client is active, the admin assigns it a Client Manager.",
        pt: "Com o cliente ativo, o admin atribui a ele um Client Manager.",
      },
    }),
    service({
      id: "client-manager",
      x: 0,
      y: 264,
      width: 190,
      height: ACTOR_HEIGHT,
      icon: UserIcon,
      title: same("Client Manager"),
      subtitle: {
        es: "Configura el cliente",
        en: "Configures the client",
        pt: "Configura o cliente",
      },
      roleTone: "client-manager",
      description: {
        es: "Desde acá el cliente queda en manos del Client Manager: define quién tiene acceso, la configuración general y conecta las cuentas de las plataformas.",
        en: "From here the client is in the Client Manager's hands: they decide who has access, set the general settings and connect the platform accounts.",
        pt: "A partir daqui o cliente fica nas mãos do Client Manager: define quem tem acesso, a configuração geral e conecta as contas das plataformas.",
      },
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
      label: { es: "crea", en: "creates", pt: "cria" },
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
      label: { es: "falla", en: "fails", pt: "falha" },
    },
    {
      id: "error-retry",
      source: "status-error",
      from: "left",
      target: "request-queue",
      to: "top",
      label: { es: "reintento", en: "retry", pt: "nova tentativa" },
    },
  ],
};

const tokens: FlowDiagramSpec = {
  nodes: [
    service({
      id: "token-check-job",
      x: 0,
      y: 0,
      width: 210,
      logos: [logo("cloud-scheduler")],
      title: { es: "Job diario", en: "Daily job", pt: "Job diário" },
      subtitle: {
        es: "Vencidos o revocados",
        en: "Expired or revoked",
        pt: "Expirados ou revogados",
      },
      description: {
        es: "Revisa todos los días que cada conexión siga viendo las cuentas del cliente y avisa en el panel cuando un acceso se revoca o un token deja de servir.",
        en: "Checks every day that each connection can still see the client's accounts and flags it in the panel when access is revoked or a token stops working.",
        pt: "Verifica todos os dias se cada conexão continua vendo as contas do cliente e avisa no painel quando um acesso é revogado ou um token deixa de funcionar.",
      },
    }),
    service({
      id: "connection-metadata",
      x: 270,
      y: 0,
      width: 220,
      logos: [logo("firestore")],
      title: {
        es: "Estado de las conexiones",
        en: "Connection status",
        pt: "Status das conexões",
      },
      subtitle: same("Firestore"),
      description: {
        es: "En Firestore solo se guarda metadata, nunca un token.",
        en: "Firestore only stores metadata, never a token.",
        pt: "No Firestore só são salvos metadados, nunca um token.",
      },
      details: {
        es: [
          "Plataformas conectadas y cuentas habilitadas.",
          "Quién las conectó y cuándo.",
          "Estado del acceso.",
        ],
        en: [
          "Connected platforms and enabled accounts.",
          "Who connected them and when.",
          "Access status.",
        ],
        pt: [
          "Plataformas conectadas e contas habilitadas.",
          "Quem as conectou e quando.",
          "Status do acesso.",
        ],
      },
    }),
    service({
      id: "client-user",
      x: 0,
      y: 134,
      height: ACTOR_HEIGHT,
      icon: UserIcon,
      title: same("Client Manager"),
      subtitle: {
        es: "Conecta las plataformas",
        en: "Connects the platforms",
        pt: "Conecta as plataformas",
      },
      roleTone: "client-manager",
      description: {
        es: "Pide al cliente que dé acceso a sus cuentas y después conecta cada plataforma desde el panel.",
        en: "Asks the client to grant access to its accounts and then connects each platform from the panel.",
        pt: "Pede ao cliente que dê acesso às suas contas e depois conecta cada plataforma pelo painel.",
      },
    }),
    service({
      id: "connect-panel",
      x: 270,
      y: 140,
      width: 230,
      logos: [logo("cloud-run")],
      title: {
        es: "Panel de configuración",
        en: "Configuration panel",
        pt: "Painel de configuração",
      },
      subtitle: {
        es: "Conecta y verifica el acceso",
        en: "Connects and checks access",
        pt: "Conecta e verifica o acesso",
      },
      description: {
        es: "Según la plataforma, inicia la autorización o recibe el token, y lista las cuentas que se ven. El Client Manager elige cuáles quedan habilitadas para el cliente.",
        en: "Depending on the platform, it starts the authorization or receives the token, and lists the visible accounts. The Client Manager picks which ones are enabled for the client.",
        pt: "Conforme a plataforma, inicia a autorização ou recebe o token, e lista as contas visíveis. O Client Manager escolhe quais ficam habilitadas para o cliente.",
      },
    }),
    service({
      id: "media-platforms",
      x: 580,
      y: 131,
      height: 84,
      logos: MEDIA_PLATFORM_LOGOS,
      title: {
        es: "Plataformas de medios",
        en: "Media platforms",
        pt: "Plataformas de mídia",
      },
      subtitle: {
        es: "Cuentas del cliente",
        en: "Client accounts",
        pt: "Contas do cliente",
      },
      description: {
        es: "El cliente da acceso a sus cuentas a Monks: vincula, comparte o autoriza según cada plataforma.",
        en: "The client grants Monks access to its accounts: it links, shares or authorizes, depending on each platform.",
        pt: "O cliente dá à Monks acesso às suas contas: vincula, compartilha ou autoriza conforme cada plataforma.",
      },
    }),
    service({
      id: "client-secret",
      x: 270,
      y: 280,
      logos: [logo("secret-manager")],
      title: {
        es: "Secretos del cliente",
        en: "Client secrets",
        pt: "Segredos do cliente",
      },
      subtitle: {
        es: "Solo su cuenta de servicio",
        en: "Its service account only",
        pt: "Só sua conta de serviço",
      },
      description: {
        es: "Los tokens que dan acceso a las cuentas de un cliente. Solo los puede leer la cuenta de servicio de ese cliente.",
        en: "The tokens that grant access to a client's accounts. Only that client's service account can read them.",
        pt: "Os tokens que dão acesso às contas de um cliente. Só a conta de serviço desse cliente pode lê-los.",
      },
      details: {
        es: [
          "Google Ads: refresh token con acceso a sus cuentas.",
          "Meta: token del usuario del sistema del cliente.",
          "TikTok: token de los anunciantes autorizados.",
        ],
        en: [
          "Google Ads: refresh token with access to its accounts.",
          "Meta: token of the client's system user.",
          "TikTok: token of the authorized advertisers.",
        ],
        pt: [
          "Google Ads: refresh token com acesso às suas contas.",
          "Meta: token do usuário do sistema do cliente.",
          "TikTok: token dos anunciantes autorizados.",
        ],
      },
    }),
    service({
      id: "monks-credentials",
      x: 270,
      y: 400,
      width: 280,
      logos: [logo("secret-manager")],
      title: {
        es: "Credenciales de Monks",
        en: "Monks credentials",
        pt: "Credenciais da Monks",
      },
      subtitle: {
        es: "Compartidas, aprobadas una vez",
        en: "Shared, approved once",
        pt: "Compartilhadas, aprovadas uma vez",
      },
      description: {
        es: "Las credenciales de las apps de Monks en cada plataforma. Identifican a Monks, no dan acceso a las cuentas de ningún cliente.",
        en: "The credentials of Monks' apps on each platform. They identify Monks and do not grant access to any client's accounts.",
        pt: "As credenciais dos apps da Monks em cada plataforma. Identificam a Monks e não dão acesso às contas de nenhum cliente.",
      },
      details: {
        es: [
          "Developer token de Google Ads.",
          "App de Meta y app de TikTok.",
        ],
        en: [
          "Google Ads developer token.",
          "Meta app and TikTok app.",
        ],
        pt: [
          "Developer token do Google Ads.",
          "App da Meta e app do TikTok.",
        ],
      },
    }),
    service({
      id: "client-worker",
      x: 580,
      y: 280,
      logos: [logo("cloud-run")],
      title: { es: "Worker del cliente", en: "Client worker", pt: "Worker do cliente" },
      subtitle: {
        es: "Con la cuenta del cliente",
        en: "With the client's account",
        pt: "Com a conta do cliente",
      },
      description: {
        es: "Usa las credenciales de Monks y los tokens de su cliente para operar solo las cuentas habilitadas de ese cliente.",
        en: "Uses the Monks credentials and its client's tokens to operate only that client's enabled accounts.",
        pt: "Usa as credenciais da Monks e os tokens do seu cliente para operar só as contas habilitadas desse cliente.",
      },
      details: {
        es: [
          "En DV360 y Merchant Center entra con la cuenta de servicio del cliente, que el cliente agrega como usuaria: no hay token que guardar.",
        ],
        en: [
          "In DV360 and Merchant Center it signs in with the client's service account, which the client adds as a user: there is no token to store.",
        ],
        pt: [
          "No DV360 e no Merchant Center entra com a conta de serviço do cliente, que o cliente adiciona como usuária: não há token para guardar.",
        ],
      },
    }),
  ],
  edges: [
    {
      id: "job-metadata",
      source: "token-check-job",
      from: "right",
      target: "connection-metadata",
      to: "left",
      label: { es: "estado", en: "status", pt: "status" },
    },
    {
      id: "panel-metadata",
      source: "connect-panel",
      from: "top",
      target: "connection-metadata",
      to: "bottom",
      label: {
        es: "cuentas habilitadas",
        en: "enabled accounts",
        pt: "contas habilitadas",
      },
    },
    { id: "user-panel", source: "client-user", from: "right", target: "connect-panel", to: "left" },
    {
      id: "panel-platforms",
      source: "connect-panel",
      from: "right",
      target: "media-platforms",
      to: "left",
      direction: "two-way",
      label: { es: "verifica el acceso", en: "checks access", pt: "verifica o acesso" },
    },
    {
      id: "panel-secret",
      source: "connect-panel",
      from: "bottom",
      target: "client-secret",
      to: "top",
      label: same("token"),
    },
    {
      id: "secret-worker",
      source: "client-secret",
      from: "right",
      target: "client-worker",
      to: "left",
      label: { es: "solo su cliente", en: "its client only", pt: "só seu cliente" },
    },
    {
      id: "monks-worker",
      source: "monks-credentials",
      from: "right",
      target: "client-worker",
      to: "bottom",
    },
    {
      id: "worker-platforms",
      source: "client-worker",
      from: "top",
      target: "media-platforms",
      to: "bottom",
      label: same("APIs"),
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
      title: { es: "Admin de plataforma", en: "Platform admin", pt: "Admin da plataforma" },
      subtitle: {
        es: "Perfil técnico · global",
        en: "Technical profile · global",
        pt: "Perfil técnico · global",
      },
      roleTone: "admin",
      description: {
        es: "Rol técnico y global, fuera de las membresías. Da de alta y de baja a los clientes y les asigna un Client Manager. Puede ver los datos de todos los clientes para controlar calidad y consistencia.",
        en: "Technical, global role, outside memberships. Handles client onboarding and offboarding and assigns each client a Client Manager. Can see every client's data to check quality and consistency.",
        pt: "Papel técnico e global, fora das associações. Faz o cadastro e o descadastro dos clientes e atribui a eles um Client Manager. Pode ver os dados de todos os clientes para controlar qualidade e consistência.",
      },
    }),
    service({
      id: "client-managers",
      x: 320,
      y: 40,
      width: 220,
      height: ACTOR_HEIGHT,
      icon: UserIcon,
      title: same("Client Manager"),
      subtitle: {
        es: "Uno por cliente o más",
        en: "One or more per client",
        pt: "Um ou mais por cliente",
      },
      roleTone: "client-manager",
      description: {
        es: "Administra su cliente: quién tiene acceso y con qué rol, la configuración general y la conexión de las cuentas. Solo puede dar los roles de operación; no puede nombrar a otro Client Manager.",
        en: "Manages their client: who has access and with which role, the general settings and the account connections. They can only grant operation roles; they cannot appoint another Client Manager.",
        pt: "Administra seu cliente: quem tem acesso e com qual papel, a configuração geral e a conexão das contas. Só pode dar os papéis de operação; não pode nomear outro Client Manager.",
      },
    }),
    {
      kind: "membership",
      id: "client-teams",
      x: 640,
      y: 22,
      width: 300,
      height: 100,
      title: { es: "Equipo del cliente", en: "Client team", pt: "Equipe do cliente" },
      subtitle: {
        es: "Personas o grupos de Google",
        en: "People or Google groups",
        pt: "Pessoas ou grupos do Google",
      },
      pills: OPERATION_ROLE_NAMES,
      description: {
        es: "Cada acceso es una membresía: une a una persona, o a un grupo de Google, con un cliente y un rol. Si es un grupo, quien entra al grupo hereda el acceso y quien sale lo pierde.",
        en: "Each access is a membership: it links a person, or a Google group, to a client and a role. With a group, whoever joins it inherits the access and whoever leaves loses it.",
        pt: "Cada acesso é uma associação: liga uma pessoa, ou um grupo do Google, a um cliente e um papel. Se for um grupo, quem entra no grupo herda o acesso e quem sai o perde.",
      },
      details: {
        es: [
          "Lead: aprueba los briefs y el envío de campañas.",
          "Operador: carga los briefs y prepara las campañas.",
          "Lectura: consulta datos y alertas, sin modificar nada.",
        ],
        en: [
          "Lead: approves briefs and campaign deployment.",
          "Operator: uploads briefs and prepares campaigns.",
          "Read-only: views data and alerts without changing anything.",
        ],
        pt: [
          "Lead: aprova os briefs e o envio de campanhas.",
          "Operador: envia os briefs e prepara as campanhas.",
          "Leitura: consulta dados e alertas, sem alterar nada.",
        ],
      },
    },
    service({
      id: "audit-log",
      x: 320,
      y: 200,
      width: 220,
      icon: ClipboardDocumentListIcon,
      title: same("Audit log"),
      subtitle: {
        es: "Quién, qué y cuándo",
        en: "Who, what and when",
        pt: "Quem, o quê e quando",
      },
      description: {
        es: "Registra cada alta, baja y cambio de rol, además de los cambios de tokens y de configuración. Se guarda en Firestore.",
        en: "Logs every addition, removal and role change, plus token and settings changes. It is stored in Firestore.",
        pt: "Registra cada inclusão, remoção e mudança de papel, além das mudanças de tokens e de configuração. É salvo no Firestore.",
      },
    }),
  ],
  edges: [
    {
      id: "admins-managers",
      source: "admins",
      from: "right",
      target: "client-managers",
      to: "left",
      label: { es: "asigna", en: "assigns", pt: "atribui" },
    },
    {
      id: "managers-teams",
      source: "client-managers",
      from: "right",
      target: "client-teams",
      to: "left",
      label: { es: "da acceso", en: "grants access", pt: "dá acesso" },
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
      title: { es: "Usuario", en: "User", pt: "Usuário" },
      subtitle: {
        es: "Cuenta de Monks",
        en: "Monks account",
        pt: "Conta da Monks",
      },
      description: {
        es: "Cada persona entra con su cuenta de Google de Monks. No hay usuarios ni contraseñas propias.",
        en: "Everyone signs in with their Monks Google account. There are no separate users or passwords.",
        pt: "Cada pessoa entra com sua conta do Google da Monks. Não há usuários nem senhas próprios.",
      },
    }),
    service({
      id: "login",
      x: 250,
      y: 150,
      width: 200,
      logos: [logo("identity-aware-proxy")],
      title: { es: "Login de Google", en: "Google sign-in", pt: "Login do Google" },
      subtitle: same("IAP"),
      description: {
        es: "Identity-Aware Proxy deja entrar solo a cuentas autorizadas. Al panel entran los admins y los Client Managers; a la app, los equipos.",
        en: "Identity-Aware Proxy only lets authorized accounts in. Admins and Client Managers get into the panel; teams get into the app.",
        pt: "O Identity-Aware Proxy só deixa entrar contas autorizadas. No painel entram os admins e os Client Managers; no app, as equipes.",
      },
    }),
    service({
      id: "client-selection",
      x: 510,
      y: 150,
      width: 190,
      icon: CursorArrowRaysIcon,
      title: { es: "Elige el cliente", en: "Picks the client", pt: "Escolhe o cliente" },
      subtitle: { es: "En la app", en: "In the app", pt: "No app" },
      description: {
        es: "El usuario elige el cliente para el que va a operar. La app nunca confía en esa elección sin validarla.",
        en: "The user picks the client they will work on. The app never trusts that choice without validating it.",
        pt: "O usuário escolhe o cliente com o qual vai operar. O app nunca confia nessa escolha sem validá-la.",
      },
    }),
    {
      kind: "decision",
      id: "access-decision",
      x: 760,
      y: 150,
      width: 200,
      height: 52,
      title: { es: "¿Tiene acceso?", en: "Has access?", pt: "Tem acesso?" },
      description: {
        es: "La capa única de acceso a datos valida el acceso antes de cada consulta. Por defecto, nadie ve nada.",
        en: "The single data access layer checks access before each query. By default, nobody sees anything.",
        pt: "A camada única de acesso a dados valida o acesso antes de cada consulta. Por padrão, ninguém vê nada.",
      },
      details: {
        es: [
          "Sí, si tiene una membresía en ese cliente, propia o por un grupo de Google.",
          "Sí, si es admin de plataforma: ve todos los clientes para controlar calidad y consistencia.",
        ],
        en: [
          "Yes, if they have a membership in that client, directly or through a Google group.",
          "Yes, if they are a platform admin: they see every client to check quality and consistency.",
        ],
        pt: [
          "Sim, se tiver uma associação nesse cliente, própria ou por um grupo do Google.",
          "Sim, se for admin da plataforma: vê todos os clientes para controlar qualidade e consistência.",
        ],
      },
    },
    service({
      id: "memberships",
      x: 760,
      y: 20,
      width: 200,
      logos: [logo("firestore")],
      title: { es: "Membresías", en: "Memberships", pt: "Associações" },
      subtitle: same("Firestore"),
      description: {
        es: "Las membresías y los roles viven en Firestore, en el plano de control. La app solo los lee.",
        en: "Memberships and roles live in Firestore, in the control plane. The app only reads them.",
        pt: "As associações e os papéis ficam no Firestore, no plano de controle. O app só os lê.",
      },
    }),
    service({
      id: "client-data",
      x: 1030,
      y: 150,
      width: 230,
      logos: [logo("bigquery"), logo("cloud-sql")],
      title: {
        es: "Datos de ese cliente",
        en: "That client's data",
        pt: "Dados desse cliente",
      },
      subtitle: {
        es: "BigQuery y Cloud SQL",
        en: "BigQuery and Cloud SQL",
        pt: "BigQuery e Cloud SQL",
      },
      description: {
        es: "La consulta solo trae datos del cliente elegido.",
        en: "The query only returns data from the selected client.",
        pt: "A consulta só traz dados do cliente escolhido.",
      },
      details: {
        es: [
          "En BigQuery, la capa consulta el dataset de ese cliente.",
          "En Cloud SQL, Row Level Security filtra las filas de ese cliente como segunda barrera.",
        ],
        en: [
          "In BigQuery, the layer queries that client's dataset.",
          "In Cloud SQL, Row Level Security filters that client's rows as a second barrier.",
        ],
        pt: [
          "No BigQuery, a camada consulta o dataset desse cliente.",
          "No Cloud SQL, Row Level Security filtra as linhas desse cliente como segunda barreira.",
        ],
      },
    }),
    service({
      id: "access-denied",
      x: 760,
      y: 280,
      width: 200,
      icon: NoSymbolIcon,
      title: { es: "Acceso denegado", en: "Access denied", pt: "Acesso negado" },
      subtitle: {
        es: "No ve ningún dato",
        en: "Sees no data",
        pt: "Não vê nenhum dado",
      },
      description: {
        es: "Sin membresía en ese cliente, la app rechaza el pedido y no consulta ningún dato.",
        en: "Without a membership in that client, the app rejects the request and queries no data.",
        pt: "Sem associação nesse cliente, o app rejeita o pedido e não consulta nenhum dado.",
      },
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
      label: { es: "consulta", en: "looks up", pt: "consulta" },
    },
    {
      id: "decision-data",
      source: "access-decision",
      from: "right",
      target: "client-data",
      to: "left",
      label: { es: "sí", en: "yes", pt: "sim" },
    },
    {
      id: "decision-denied",
      source: "access-decision",
      from: "bottom",
      target: "access-denied",
      to: "top",
      label: { es: "no", en: "no", pt: "não" },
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
      title: {
        es: "Costo directo · por cliente",
        en: "Direct cost · per client",
        pt: "Custo direto · por cliente",
      },
    },
    {
      kind: "group",
      id: "shared-spend",
      x: 0,
      y: 400,
      width: 260,
      height: 360,
      title: {
        es: "Costo compartido · se reparte",
        en: "Shared cost · split",
        pt: "Custo compartilhado · dividido",
      },
    },
    service({
      id: "client-jobs",
      x: 15,
      y: 50,
      width: 230,
      logos: [logo("cloud-run")],
      title: { es: "Jobs del cliente", en: "Client jobs", pt: "Jobs do cliente" },
      subtitle: { es: "Worker y alertas", en: "Worker and alerts", pt: "Worker e alertas" },
      description: {
        es: "El worker y la evaluación de alertas de cada cliente llevan la etiqueta del cliente.",
        en: "Each client's worker and alert evaluation carry the client label.",
        pt: "O worker e a avaliação de alertas de cada cliente levam o rótulo do cliente.",
      },
      details: {
        es: ["La etiqueta va en la plantilla del job; si se pone en otro nivel, no llega a la facturación."],
        en: ["The label goes on the job template; set at any other level, it does not reach billing."],
        pt: ["O rótulo vai no template do job; se for colocado em outro nível, não chega ao faturamento."],
      },
    }),
    service({
      id: "client-queries",
      x: 15,
      y: 130,
      width: 230,
      logos: [logo("bigquery")],
      title: {
        es: "Consultas de BigQuery",
        en: "BigQuery queries",
        pt: "Consultas do BigQuery",
      },
      subtitle: {
        es: "Del worker, alertas y app",
        en: "From worker, alerts and app",
        pt: "Do worker, alertas e app",
      },
      description: {
        es: "Cada consulta lleva la etiqueta del cliente desde que se lanza: no se puede agregar después.",
        en: "Each query carries the client label from the moment it runs: it cannot be added later.",
        pt: "Cada consulta leva o rótulo do cliente desde que é disparada: não dá para adicioná-lo depois.",
      },
      details: {
        es: [
          "Con precio por consulta, la etiqueta alcanza para atribuir el costo.",
          "Con capacidad reservada, el costo se reparte según el tiempo de procesamiento de cada cliente.",
        ],
        en: [
          "With on-demand pricing, the label is enough to attribute the cost.",
          "With reserved capacity, the cost is split by each client's processing time.",
        ],
        pt: [
          "Com preço por consulta, o rótulo basta para atribuir o custo.",
          "Com capacidade reservada, o custo é dividido conforme o tempo de processamento de cada cliente.",
        ],
      },
    }),
    service({
      id: "client-storage",
      x: 15,
      y: 210,
      width: 230,
      logos: [logo("bigquery"), logo("cloud-storage")],
      title: { es: "Datos y archivos", en: "Data and files", pt: "Dados e arquivos" },
      subtitle: {
        es: "Dataset y bucket",
        en: "Dataset and bucket",
        pt: "Dataset e bucket",
      },
      description: {
        es: "El dataset y el bucket de cada cliente llevan su etiqueta, y su almacenamiento se le atribuye directo.",
        en: "Each client's dataset and bucket carry its label, and their storage is attributed to it directly.",
        pt: "O dataset e o bucket de cada cliente levam seu rótulo, e o armazenamento é atribuído direto a ele.",
      },
    }),
    service({
      id: "client-llm",
      x: 15,
      y: 290,
      width: 230,
      logos: [logo("vertex-ai")],
      title: { es: "Llamadas a Gemini", en: "Gemini calls", pt: "Chamadas ao Gemini" },
      subtitle: same("Vertex AI"),
      description: {
        es: "Cada llamada lleva la etiqueta del cliente en el pedido, así su costo se atribuye directo.",
        en: "Each call carries the client label in the request, so its cost is attributed directly.",
        pt: "Cada chamada leva o rótulo do cliente no pedido, assim seu custo é atribuído direto.",
      },
    }),
    service({
      id: "shared-app",
      x: 15,
      y: 450,
      width: 230,
      logos: [logo("cloud-run"), logo("cloud-sql")],
      title: { es: "App de operación", en: "Operations app", pt: "App de operação" },
      subtitle: {
        es: "Según el uso",
        en: "By usage",
        pt: "Conforme o uso",
      },
      description: {
        es: "La app y su Cloud SQL se reparten según la cantidad de pedidos de cada cliente.",
        en: "The app and its Cloud SQL are split by each client's number of requests.",
        pt: "O app e seu Cloud SQL são divididos conforme a quantidade de pedidos de cada cliente.",
      },
    }),
    service({
      id: "shared-models",
      x: 15,
      y: 530,
      width: 230,
      logos: [logo("cloud-run")],
      title: { es: "Modelos de alertas", en: "Alert models", pt: "Modelos de alertas" },
      subtitle: {
        es: "Según el tiempo de proceso",
        en: "By processing time",
        pt: "Conforme o tempo de uso",
      },
      description: {
        es: "Los modelos compartidos se reparten según el tiempo de proceso que usó cada cliente.",
        en: "Shared models are split by the processing time each client used.",
        pt: "Os modelos compartilhados são divididos conforme o tempo de processamento que cada cliente usou.",
      },
    }),
    service({
      id: "shared-control-plane",
      x: 15,
      y: 610,
      width: 230,
      logos: [logo("cloud-run"), logo("firestore")],
      title: { es: "Plano de control", en: "Control plane", pt: "Plano de controle" },
      subtitle: { es: "En partes iguales", en: "In equal parts", pt: "Em partes iguais" },
      description: {
        es: "El panel, Firestore, el provisioner y el orquestador se reparten en partes iguales entre los clientes activos.",
        en: "The panel, Firestore, the provisioner and the orchestrator are split equally among active clients.",
        pt: "O painel, o Firestore, o provisioner e o orquestrador são divididos em partes iguais entre os clientes ativos.",
      },
    }),
    service({
      id: "shared-platform",
      x: 15,
      y: 690,
      width: 230,
      icon: ServerStackIcon,
      title: { es: "Resto del proyecto", en: "Rest of the project", pt: "Resto do projeto" },
      subtitle: {
        es: "Según el costo directo",
        en: "By direct cost",
        pt: "Conforme o custo direto",
      },
      description: {
        es: "Lo que no lleva etiqueta y no es de ningún componente compartido (por ejemplo, logs y red) se reparte en proporción al costo directo de cada cliente.",
        en: "Anything without a label that does not belong to a shared component (for example, logs and networking) is split in proportion to each client's direct cost.",
        pt: "O que não tem rótulo e não pertence a nenhum componente compartilhado (por exemplo, logs e rede) é dividido em proporção ao custo direto de cada cliente.",
      },
    }),
    service({
      id: "billing-export",
      x: 340,
      y: 160,
      width: 230,
      logos: [logo("billing")],
      title: { es: "Facturación de GCP", en: "GCP billing", pt: "Faturamento do GCP" },
      subtitle: {
        es: "Exportación detallada",
        en: "Detailed export",
        pt: "Exportação detalhada",
      },
      description: {
        es: "Exportación detallada de la facturación a BigQuery. Trae el costo de cada recurso con sus etiquetas, directo y compartido.",
        en: "Detailed billing export to BigQuery. It brings the cost of each resource with its labels, both direct and shared.",
        pt: "Exportação detalhada do faturamento para o BigQuery. Traz o custo de cada recurso com seus rótulos, direto e compartilhado.",
      },
      details: {
        es: ["Solo trae datos desde que se activa, así que conviene activarla cuanto antes."],
        en: ["It only has data from the day it is enabled, so it is best to enable it as soon as possible."],
        pt: ["Só traz dados a partir de quando é ativada, então convém ativá-la o quanto antes."],
      },
    }),
    service({
      id: "usage-events",
      x: 340,
      y: 630,
      width: 230,
      logos: [logo("cloud-sql"), logo("bigquery")],
      title: { es: "Uso por cliente", en: "Usage per client", pt: "Uso por cliente" },
      subtitle: {
        es: "Cloud SQL con réplica en BigQuery",
        en: "Cloud SQL replicated to BigQuery",
        pt: "Cloud SQL com réplica no BigQuery",
      },
      description: {
        es: "La app y los modelos registran en Cloud SQL cuánto usa cada cliente. Es la medida con la que se reparte lo compartido.",
        en: "The app and the models record in Cloud SQL how much each client uses. It is the measure used to split shared costs.",
        pt: "O app e os modelos registram no Cloud SQL quanto cada cliente usa. É a medida usada para dividir o que é compartilhado.",
      },
      details: {
        es: [
          "Datastream replica la tabla de uso y el log de eventos a BigQuery de forma continua.",
          "El job de costos y los dashboards leen de la réplica, nunca de Cloud SQL, para no cargar la base de la app.",
        ],
        en: [
          "Datastream continuously replicates the usage table and the event log to BigQuery.",
          "The cost job and the dashboards read from the replica, never from Cloud SQL, so they do not load the app's database.",
        ],
        pt: [
          "O Datastream replica a tabela de uso e o log de eventos para o BigQuery de forma contínua.",
          "O job de custos e os dashboards leem da réplica, nunca do Cloud SQL, para não sobrecarregar o banco do app.",
        ],
      },
    }),
    service({
      id: "cost-job",
      x: 640,
      y: 400,
      width: 230,
      logos: [logo("cloud-scheduler"), logo("cloud-run")],
      title: { es: "Job de costos", en: "Cost job", pt: "Job de custos" },
      subtitle: {
        es: "Corre todos los días",
        en: "Runs every day",
        pt: "Roda todos os dias",
      },
      description: {
        es: "Todos los días suma el costo directo de cada cliente y le agrega su parte de lo compartido. La regla de reparto vive solo acá.",
        en: "Every day it adds up each client's direct cost and adds its share of the shared cost. The split rule lives only here.",
        pt: "Todos os dias soma o custo direto de cada cliente e acrescenta sua parte do compartilhado. A regra de divisão fica só aqui.",
      },
      details: {
        es: [
          "Recalcula los últimos días, porque la facturación puede tardar en llegar o corregirse.",
          "Concilia contra el total de la factura: la suma de los clientes más lo no atribuido tiene que dar el total.",
          "Unos días después de terminar el mes, lo cierra y ya no lo recalcula.",
        ],
        en: [
          "Recalculates the last few days, because billing data can arrive late or be corrected.",
          "Reconciles against the invoice total: the sum of the clients plus the unattributed cost must match the total.",
          "A few days after the month ends, it closes it and stops recalculating it.",
        ],
        pt: [
          "Recalcula os últimos dias, porque o faturamento pode demorar a chegar ou ser corrigido.",
          "Concilia com o total da fatura: a soma dos clientes mais o não atribuído tem que dar o total.",
          "Alguns dias depois do fim do mês, fecha o mês e não o recalcula mais.",
        ],
      },
    }),
    service({
      id: "cost-table",
      x: 940,
      y: 400,
      width: 230,
      logos: [logo("bigquery")],
      title: { es: "Costos por cliente", en: "Costs per client", pt: "Custos por cliente" },
      subtitle: { es: "Por día y por mes", en: "By day and by month", pt: "Por dia e por mês" },
      description: {
        es: "Costo de cada cliente por día, directo y repartido, en un dataset de costos compartido. Los meses cerrados quedan como histórico.",
        en: "Each client's daily cost, direct and allocated, in a shared cost dataset. Closed months are kept as history.",
        pt: "Custo de cada cliente por dia, direto e rateado, em um dataset de custos compartilhado. Os meses fechados ficam como histórico.",
      },
    }),
    service({
      id: "unattributed-cost",
      x: 640,
      y: 540,
      width: 230,
      icon: ExclamationTriangleIcon,
      title: { es: "Sin atribuir", en: "Unattributed", pt: "Não atribuído" },
      subtitle: {
        es: "Se reporta aparte",
        en: "Reported separately",
        pt: "Reportado à parte",
      },
      description: {
        es: "Gasto sin dueño claro. No se le asigna a ningún cliente a la fuerza: se muestra aparte, solo a los admins, para revisarlo.",
        en: "Spend with no clear owner. It is not forced onto any client: it is shown separately, to admins only, for review.",
        pt: "Gasto sem dono claro. Não é atribuído a nenhum cliente à força: é mostrado à parte, só para os admins, para revisão.",
      },
    }),
    service({
      id: "cost-dashboard",
      x: 1240,
      y: 320,
      width: 230,
      icon: ChartBarIcon,
      title: { es: "Costos en el panel", en: "Costs in the panel", pt: "Custos no painel" },
      subtitle: {
        es: "Admins y Client Managers",
        en: "Admins and Client Managers",
        pt: "Admins e Client Managers",
      },
      description: {
        es: "Visualizaciones construidas en el panel del plano de control, con los mismos accesos que el resto del panel.",
        en: "Visualizations built into the control plane panel, with the same access rules as the rest of the panel.",
        pt: "Visualizações construídas no painel do plano de controle, com os mesmos acessos que o resto do painel.",
      },
      details: {
        es: [
          "Los admins ven todos los clientes, con totales, comparaciones y lo no atribuido.",
          "Cada Client Manager ve solo su cliente.",
          "Muestra el mes en curso actualizado al día y el histórico por mes.",
        ],
        en: [
          "Admins see every client, with totals, comparisons and the unattributed cost.",
          "Each Client Manager sees only their client.",
          "Shows the current month updated daily and the monthly history.",
        ],
        pt: [
          "Os admins veem todos os clientes, com totais, comparações e o não atribuído.",
          "Cada Client Manager vê só seu cliente.",
          "Mostra o mês em curso atualizado diariamente e o histórico por mês.",
        ],
      },
    }),
    service({
      id: "cost-report",
      x: 1240,
      y: 480,
      width: 230,
      logos: [logo("gmail")],
      title: { es: "Reporte mensual", en: "Monthly report", pt: "Relatório mensal" },
      subtitle: { es: "Por mail", en: "By email", pt: "Por e-mail" },
      description: {
        es: "Cuando se cierra el mes, se envía un resumen por mail. Los admins reciben el de todos los clientes y cada Client Manager el de su cliente.",
        en: "When the month closes, a summary is sent by email. Admins get the one for all clients and each Client Manager gets the one for their client.",
        pt: "Quando o mês é fechado, um resumo é enviado por e-mail. Os admins recebem o de todos os clientes e cada Client Manager o do seu cliente.",
      },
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
      label: { es: "costo", en: "cost", pt: "custo" },
      stepPosition: 0.35,
    },
    {
      id: "usage-job",
      source: "usage-events",
      from: "right",
      target: "cost-job",
      to: "left-lo",
      label: { es: "uso (réplica)", en: "usage (replica)", pt: "uso (réplica)" },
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
      label: { es: "a diario", en: "daily", pt: "diariamente" },
      stepPosition: 0.4,
    },
    {
      id: "table-report",
      source: "cost-table",
      from: "right-lo",
      target: "cost-report",
      to: "left",
      label: { es: "cada mes", en: "monthly", pt: "todo mês" },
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
      width: 200,
      logos: [logo("cloud-build")],
      title: { es: "Nueva versión", en: "New version", pt: "Nova versão" },
      subtitle: {
        es: "Se publica un release",
        en: "A release is published",
        pt: "Um release é publicado",
      },
      description: {
        es: "Cada versión nueva del código se despliega una sola vez para todos los clientes, siguiendo siempre los mismos pasos.",
        en: "Each new version of the code is deployed once for all clients, always following the same steps.",
        pt: "Cada nova versão do código é implantada uma única vez para todos os clientes, seguindo sempre os mesmos passos.",
      },
    }),
    service({
      id: "staging",
      x: 250,
      y: 120,
      width: 200,
      logos: [logo("cloud-run")],
      title: same("Staging"),
      subtitle: {
        es: "Proyecto separado",
        en: "Separate project",
        pt: "Projeto separado",
      },
      description: {
        es: "La versión se despliega primero en un proyecto de staging, separado de producción, con los mismos pasos, y se corren las pruebas.",
        en: "The version is first deployed to a staging project, separate from production, with the same steps, and the tests are run.",
        pt: "A versão é implantada primeiro em um projeto de staging, separado de produção, com os mesmos passos, e os testes são executados.",
      },
    }),
    {
      kind: "decision",
      id: "tests-decision",
      x: 510,
      y: 120,
      width: 200,
      height: 52,
      title: { es: "¿Pasan las pruebas?", en: "Tests pass?", pt: "Testes passam?" },
      description: {
        es: "La decisión es automática: si las pruebas pasan, la versión sigue a producción sin aprobación manual.",
        en: "The decision is automatic: if the tests pass, the version moves on to production with no manual approval.",
        pt: "A decisão é automática: se os testes passarem, a versão segue para produção sem aprovação manual.",
      },
    },
    status({
      id: "release-stopped",
      x: 515,
      y: 0,
      status: "error",
      title: { es: "Se frena el release", en: "Release stopped", pt: "Release interrompido" },
      description: {
        es: "Si las pruebas fallan, la versión no llega a producción y ningún cliente se ve afectado.",
        en: "If the tests fail, the version does not reach production and no client is affected.",
        pt: "Se os testes falharem, a versão não chega a produção e nenhum cliente é afetado.",
      },
    }),
    service({
      id: "migrations",
      x: 760,
      y: 120,
      width: 230,
      logos: [logo("cloud-sql"), logo("bigquery")],
      title: { es: "Migraciones", en: "Migrations", pt: "Migrações" },
      subtitle: {
        es: "Cloud SQL y datasets",
        en: "Cloud SQL and datasets",
        pt: "Cloud SQL e datasets",
      },
      description: {
        es: "Primero se migran las bases, con cambios compatibles hacia atrás: el código anterior tiene que seguir funcionando mientras se despliega el nuevo.",
        en: "Databases are migrated first, with backward-compatible changes: the previous code must keep working while the new one is deployed.",
        pt: "Primeiro os bancos são migrados, com mudanças compatíveis com versões anteriores: o código anterior tem que continuar funcionando enquanto o novo é implantado.",
      },
      details: {
        es: [
          "El Cloud SQL compartido se migra una sola vez, con un backup previo.",
          "Un job recorre los datasets de todos los clientes y aplica las migraciones pendientes. Se puede correr de nuevo sin efectos duplicados.",
          "Las migraciones no se revierten: si algo sale mal, se corrige con una migración nueva.",
        ],
        en: [
          "The shared Cloud SQL is migrated once, after a backup.",
          "A job goes through every client's dataset and applies pending migrations. It can be rerun without duplicate effects.",
          "Migrations are not rolled back: if something goes wrong, it is fixed with a new migration.",
        ],
        pt: [
          "O Cloud SQL compartilhado é migrado uma única vez, com um backup prévio.",
          "Um job percorre os datasets de todos os clientes e aplica as migrações pendentes. Pode ser executado de novo sem efeitos duplicados.",
          "As migrações não são revertidas: se algo der errado, é corrigido com uma nova migração.",
        ],
      },
    }),
    service({
      id: "shared-services",
      x: 760,
      y: 270,
      width: 220,
      logos: [logo("cloud-run")],
      title: {
        es: "Servicios compartidos",
        en: "Shared services",
        pt: "Serviços compartilhados",
      },
      subtitle: {
        es: "Panel, app y modelos",
        en: "Panel, app and models",
        pt: "Painel, app e modelos",
      },
      description: {
        es: "El panel, la app de operación y los modelos de alertas pasan a la nueva versión con tráfico gradual.",
        en: "The panel, the operations app and the alert models move to the new version with gradual traffic.",
        pt: "O painel, o app de operação e os modelos de alertas passam para a nova versão com tráfego gradual.",
      },
      details: {
        es: ["Si algo falla, el tráfico vuelve a la revisión anterior."],
        en: ["If something fails, traffic goes back to the previous revision."],
        pt: ["Se algo falhar, o tráfego volta para a revisão anterior."],
      },
    }),
    service({
      id: "client-jobs",
      x: 500,
      y: 270,
      width: 220,
      logos: [logo("cloud-run")],
      title: { es: "Jobs y recursos", en: "Jobs and resources", pt: "Jobs e recursos" },
      subtitle: {
        es: "De todos los clientes",
        en: "For all clients",
        pt: "De todos os clientes",
      },
      description: {
        es: "Los jobs de todos los clientes (worker y evaluación de alertas) pasan a la nueva imagen a la vez, y sus recursos se actualizan de forma automatizada.",
        en: "All clients' jobs (worker and alert evaluation) move to the new image at once, and their resources are updated automatically.",
        pt: "Os jobs de todos os clientes (worker e avaliação de alertas) passam para a nova imagem ao mesmo tempo, e seus recursos são atualizados de forma automatizada.",
      },
      details: {
        es: ["Si la actualización falla en un cliente, se reintenta ese cliente sin afectar al resto."],
        en: ["If the update fails for one client, that client is retried without affecting the rest."],
        pt: ["Se a atualização falhar em um cliente, esse cliente é repetido sem afetar os demais."],
      },
    }),
    service({
      id: "all-clients",
      x: 250,
      y: 270,
      width: 200,
      icon: BuildingOffice2Icon,
      title: { es: "Todos los clientes", en: "All clients", pt: "Todos os clientes" },
      subtitle: {
        es: "En la nueva versión",
        en: "On the new version",
        pt: "Na nova versão",
      },
      description: {
        es: "Al terminar, todos los clientes quedan en la misma versión.",
        en: "When it finishes, all clients are on the same version.",
        pt: "Ao terminar, todos os clientes ficam na mesma versão.",
      },
    }),
    service({
      id: "rollback",
      x: 500,
      y: 400,
      width: 220,
      icon: ArrowUturnLeftIcon,
      title: { es: "Vuelta atrás", en: "Rollback", pt: "Rollback" },
      subtitle: {
        es: "A la versión anterior",
        en: "To the previous version",
        pt: "Para a versão anterior",
      },
      description: {
        es: "Los servicios vuelven a su revisión anterior y los jobs a la imagen anterior. Las bases no se revierten porque sus cambios son compatibles con el código anterior.",
        en: "Services go back to their previous revision and jobs to the previous image. Databases are not rolled back because their changes are compatible with the previous code.",
        pt: "Os serviços voltam para a revisão anterior e os jobs para a imagem anterior. Os bancos não são revertidos porque suas mudanças são compatíveis com o código anterior.",
      },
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
      label: { es: "no", en: "no", pt: "não" },
    },
    {
      id: "decision-migrations",
      source: "tests-decision",
      from: "right",
      target: "migrations",
      to: "left",
      label: { es: "sí", en: "yes", pt: "sim" },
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
      label: { es: "si falla", en: "on failure", pt: "se falhar" },
    },
    {
      id: "jobs-rollback",
      source: "client-jobs",
      from: "bottom",
      target: "rollback",
      to: "top",
      label: { es: "si falla", en: "on failure", pt: "se falhar" },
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
