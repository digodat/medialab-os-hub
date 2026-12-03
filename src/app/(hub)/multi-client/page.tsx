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
import { getTranslations } from "next-intl/server";
import type { ComponentType, ReactNode, SVGProps } from "react";

import { ArchitectureTabs } from "@/components/multi-client/architecture-tabs";
import { FlowDiagramDynamic } from "@/components/multi-client/flow-diagram-dynamic";
import { SectionAnchorLink } from "@/components/multi-client/section-anchor-link";
import { SectionInfoButton } from "@/components/multi-client/section-info-button";
import type { L10n } from "@/i18n/config";
import { getL10n } from "@/i18n/server";

export async function generateMetadata() {
  const t = await getTranslations("common");
  return { title: t("sectionTitle", { section: t("nav.multiClient") }) };
}

type HeroIcon = ComponentType<SVGProps<SVGSVGElement>>;

const SECTIONS = [
  { id: "modelo", labelKey: "model", Icon: Squares2X2Icon },
  { id: "arquitectura", labelKey: "architecture", Icon: CircleStackIcon },
  { id: "alta", labelKey: "onboarding", Icon: UserPlusIcon },
  { id: "tokens", labelKey: "tokens", Icon: KeyIcon },
  { id: "permisos", labelKey: "permissions", Icon: ShieldCheckIcon },
  { id: "costos", labelKey: "costs", Icon: BanknotesIcon },
  { id: "riesgos", labelKey: "risks", Icon: ExclamationTriangleIcon },
  { id: "versiones", labelKey: "releases", Icon: RocketLaunchIcon },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

const MODEL_PROPERTIES: { title: L10n; description: L10n }[] = [
  {
    title: {
      es: "Un despliegue para todos",
      en: "One deployment for everyone",
      pt: "Uma implantação para todos",
    },
    description: {
      es: "El panel, la app y los workers se despliegan una sola vez para todos los clientes, y las migraciones corren sobre todos a la vez.",
      en: "The panel, the app, and the workers are deployed once for all clients, and migrations run on all of them at the same time.",
      pt: "O painel, o app e os workers são implantados uma única vez para todos os clientes, e as migrações rodam em todos ao mesmo tempo.",
    },
  },
  {
    title: { es: "Costo por cliente", en: "Cost per client", pt: "Custo por cliente" },
    description: {
      es: "Exacto en el cómputo, BigQuery y storage de cada cliente; lo compartido (servicios, bases y orquestador) se prorratea.",
      en: "Exact for each client's compute, BigQuery, and storage; shared costs (services, databases, and orchestrator) are prorated.",
      pt: "Exato no processamento, BigQuery e storage de cada cliente; o compartilhado (serviços, bancos de dados e orquestrador) é rateado.",
    },
  },
  {
    title: { es: "Aislamiento", en: "Isolation", pt: "Isolamento" },
    description: {
      es: "Tokens, datasets y archivos aislados por cliente; solo el worker de cada cliente toca sus tokens y las plataformas.",
      en: "Tokens, datasets, and files isolated per client; only each client's worker touches its tokens and the platforms.",
      pt: "Tokens, datasets e arquivos isolados por cliente; só o worker de cada cliente acessa seus tokens e as plataformas.",
    },
  },
  {
    title: { es: "Soporte bajo", en: "Low maintenance", pt: "Baixa manutenção" },
    description: {
      es: "Un solo proyecto de GCP, un panel y una app compartida por todos los clientes.",
      en: "A single GCP project, one panel, and one app shared by all clients.",
      pt: "Um único projeto de GCP, um painel e um app compartilhado por todos os clientes.",
    },
  },
];

type RolePermission = boolean | L10n;

const ROLE_COLUMNS: L10n[] = [
  { es: "Admin de plataforma", en: "Platform admin", pt: "Admin da plataforma" },
  { es: "Client Manager", en: "Client Manager", pt: "Client Manager" },
  { es: "Lead", en: "Lead", pt: "Lead" },
  { es: "Operador", en: "Operator", pt: "Operador" },
  { es: "Lectura", en: "Read-only", pt: "Leitura" },
];

const ALL_CLIENTS: L10n = { es: "Todos los clientes", en: "All clients", pt: "Todos os clientes" };
const OWN_CLIENT: L10n = { es: "Su cliente", en: "Their client", pt: "Seu cliente" };

const ROLE_PERMISSIONS: { action: L10n; permissions: RolePermission[] }[] = [
  {
    action: {
      es: "Dar de alta y de baja clientes",
      en: "Onboard and offboard clients",
      pt: "Cadastrar e descadastrar clientes",
    },
    permissions: [true, false, false, false, false],
  },
  {
    action: {
      es: "Asignar Client Managers",
      en: "Assign Client Managers",
      pt: "Atribuir Client Managers",
    },
    permissions: [true, false, false, false, false],
  },
  {
    action: {
      es: "Dar acceso al cliente (lead, operador, lectura)",
      en: "Grant access to the client (lead, operator, read-only)",
      pt: "Dar acesso ao cliente (lead, operador, leitura)",
    },
    permissions: [false, true, false, false, false],
  },
  {
    action: {
      es: "Configurar el cliente y conectar las cuentas de las plataformas",
      en: "Configure the client and connect the platform accounts",
      pt: "Configurar o cliente e conectar as contas das plataformas",
    },
    permissions: [false, true, false, false, false],
  },
  {
    action: {
      es: "Cargar briefs y preparar campañas",
      en: "Upload briefs and prepare campaigns",
      pt: "Carregar briefs e preparar campanhas",
    },
    permissions: [false, false, true, true, false],
  },
  {
    action: {
      es: "Aprobar briefs y el envío de campañas",
      en: "Approve briefs and campaign deployment",
      pt: "Aprovar briefs e o envio de campanhas",
    },
    permissions: [false, false, true, false, false],
  },
  {
    action: { es: "Ver datos y alertas", en: "View data and alerts", pt: "Ver dados e alertas" },
    permissions: [ALL_CLIENTS, OWN_CLIENT, OWN_CLIENT, OWN_CLIENT, OWN_CLIENT],
  },
];

function RolePermissionCell({
  permission,
  l,
  yesLabel,
  noLabel,
}: {
  permission: RolePermission;
  l: (value: L10n) => string;
  yesLabel: string;
  noLabel: string;
}) {
  if (typeof permission === "object") {
    return <span className="text-foreground/70">{l(permission)}</span>;
  }
  if (permission) {
    return <CheckIcon aria-label={yesLabel} className="mx-auto h-4 w-4 text-brand" />;
  }
  return (
    <span aria-label={noLabel} className="text-foreground/25">
      —
    </span>
  );
}

const SERVICE_ACCOUNT_STORED: L10n = {
  es: "Nada: el worker entra con esa cuenta de servicio.",
  en: "Nothing: the worker signs in with that service account.",
  pt: "Nada: o worker entra com essa conta de serviço.",
};

const WHILE_USER: L10n = {
  es: "Mientras siga como usuaria.",
  en: "As long as it remains a user.",
  pt: "Enquanto continuar como usuária.",
};

const PLATFORM_ACCESS: { platform: string; access: L10n; stored: L10n; expiry: L10n }[] = [
  {
    platform: "Google Ads",
    access: {
      es: "Vincula sus cuentas al MCC de Monks aceptando la invitación.",
      en: "Links its accounts to the Monks MCC by accepting the invitation.",
      pt: "Vincula suas contas ao MCC da Monks aceitando o convite.",
    },
    stored: {
      es: "Un refresh token con acceso a esas cuentas.",
      en: "A refresh token with access to those accounts.",
      pt: "Um refresh token com acesso a essas contas.",
    },
    expiry: {
      es: "Se corta si se revoca el acceso o se desvincula la cuenta.",
      en: "Stops working if access is revoked or the account is unlinked.",
      pt: "Deixa de funcionar se o acesso for revogado ou a conta for desvinculada.",
    },
  },
  {
    platform: "Meta",
    access: {
      es: "Comparte con el Business Manager de Monks sus cuentas publicitarias, páginas, píxeles y catálogos.",
      en: "Shares its ad accounts, pages, pixels, and catalogs with the Monks Business Manager.",
      pt: "Compartilha com o Business Manager da Monks suas contas de anúncios, páginas, pixels e catálogos.",
    },
    stored: {
      es: "El token de un usuario del sistema propio del cliente, con solo sus activos asignados.",
      en: "The token of a system user owned by the client, with only its assigned assets.",
      pt: "O token de um usuário do sistema próprio do cliente, apenas com seus ativos atribuídos.",
    },
    expiry: {
      es: "No vence. Deja de ver lo que el cliente deje de compartir.",
      en: "Does not expire. It loses sight of anything the client stops sharing.",
      pt: "Não vence. Deixa de ver o que o cliente deixar de compartilhar.",
    },
  },
  {
    platform: "TikTok",
    access: {
      es: "Autoriza la app de Monks para sus anunciantes, o los comparte con el Business Center de Monks.",
      en: "Authorizes the Monks app for its advertisers, or shares them with the Monks Business Center.",
      pt: "Autoriza o app da Monks para seus anunciantes, ou os compartilha com o Business Center da Monks.",
    },
    stored: {
      es: "El token de los anunciantes autorizados.",
      en: "The token for the authorized advertisers.",
      pt: "O token dos anunciantes autorizados.",
    },
    expiry: {
      es: "No vence hasta que el cliente lo revoca.",
      en: "Does not expire until the client revokes it.",
      pt: "Não vence até o cliente revogá-lo.",
    },
  },
  {
    platform: "DV360",
    access: {
      es: "Agrega la cuenta de servicio del cliente como usuaria de sus anunciantes.",
      en: "Adds the client's service account as a user of its advertisers.",
      pt: "Adiciona a conta de serviço do cliente como usuária de seus anunciantes.",
    },
    stored: SERVICE_ACCOUNT_STORED,
    expiry: WHILE_USER,
  },
  {
    platform: "Merchant Center",
    access: {
      es: "Agrega la cuenta de servicio del cliente como usuaria de su cuenta.",
      en: "Adds the client's service account as a user of its account.",
      pt: "Adiciona a conta de serviço do cliente como usuária de sua conta.",
    },
    stored: SERVICE_ACCOUNT_STORED,
    expiry: WHILE_USER,
  },
];

const RISK_GROUPS: {
  category: L10n;
  risks: { risk: L10n; mitigation: L10n }[];
}[] = [
  {
    category: { es: "Datos y accesos", en: "Data and access", pt: "Dados e acessos" },
    risks: [
      {
        risk: {
          es: "Acceso a datos de otros clientes",
          en: "Access to other clients' data",
          pt: "Acesso a dados de outros clientes",
        },
        mitigation: {
          es: "Nadie tiene roles de datos a nivel proyecto: los permisos se dan por dataset, bucket o secreto, y no hay roles básicos (Owner, Editor) en producción. Los admins de plataforma ven todos los clientes por diseño, para controlar calidad y consistencia.",
          en: "Nobody has project-level data roles: permissions are granted per dataset, bucket, or secret, and there are no basic roles (Owner, Editor) in production. Platform admins see all clients by design, to check quality and consistency.",
          pt: "Ninguém tem papéis de dados no nível do projeto: as permissões são concedidas por dataset, bucket ou secret, e não há papéis básicos (Owner, Editor) em produção. Os admins da plataforma veem todos os clientes por design, para controlar qualidade e consistência.",
        },
      },
      {
        risk: {
          es: "La app de operación puede leer todos los datasets",
          en: "The operations app can read every dataset",
          pt: "O app de operação pode ler todos os datasets",
        },
        mitigation: {
          es: "El permiso se da dataset por dataset, nunca a nivel proyecto. Una capa única de acceso a datos exige el cliente seleccionado y valida la membresía antes de cada consulta.",
          en: "Permission is granted dataset by dataset, never at the project level. A single data access layer requires the selected client and validates membership before every query.",
          pt: "A permissão é concedida dataset por dataset, nunca no nível do projeto. Uma camada única de acesso a dados exige o cliente selecionado e valida a associação antes de cada consulta.",
        },
      },
      {
        risk: {
          es: "Los datos operativos de todos los clientes comparten Cloud SQL",
          en: "Operational data for all clients shares Cloud SQL",
          pt: "Os dados operacionais de todos os clientes compartilham o Cloud SQL",
        },
        mitigation: {
          es: "Cada fila lleva su cliente y Row Level Security filtra por el cliente seleccionado.",
          en: "Every row carries its client, and Row Level Security filters by the selected client.",
          pt: "Cada linha leva seu cliente e o Row Level Security filtra pelo cliente selecionado.",
        },
      },
      {
        risk: {
          es: "Un permiso mal dado a nivel proyecto expone a todos los clientes",
          en: "A misconfigured project-level permission exposes every client",
          pt: "Uma permissão mal concedida no nível do projeto expõe todos os clientes",
        },
        mitigation: {
          es: "Los permisos se dan solo por la automatización, con un check en CI, y una alerta avisa de cualquier cambio de permisos hecho a mano.",
          en: "Permissions are granted only through automation, with a CI check, and an alert flags any permission change made by hand.",
          pt: "As permissões são concedidas apenas pela automação, com um check no CI, e um alerta avisa sobre qualquer mudança de permissões feita manualmente.",
        },
      },
      {
        risk: {
          es: "La baja de un cliente no borra todos sus datos",
          en: "Offboarding a client does not delete all of its data",
          pt: "O descadastro de um cliente não apaga todos os seus dados",
        },
        mitigation: {
          es: "Además de eliminar sus recursos, la baja borra las filas del cliente en Cloud SQL y sus documentos en Firestore.",
          en: "Besides deleting its resources, offboarding deletes the client's rows in Cloud SQL and its documents in Firestore.",
          pt: "Além de excluir seus recursos, o descadastro apaga as linhas do cliente no Cloud SQL e seus documentos no Firestore.",
        },
      },
    ],
  },
  {
    category: { es: "Capacidad", en: "Capacity", pt: "Capacidade" },
    risks: [
      {
        risk: {
          es: "Cuotas del proyecto compartidas",
          en: "Shared project quotas",
          pt: "Cotas do projeto compartilhadas",
        },
        mitigation: {
          es: "Colas y límites de concurrencia por cliente en el orquestador.",
          en: "Per-client queues and concurrency limits in the orchestrator.",
          pt: "Filas e limites de concorrência por cliente no orquestrador.",
        },
      },
      {
        risk: {
          es: "Un cliente que consume de más afecta a los demás",
          en: "A client that overconsumes affects the others",
          pt: "Um cliente que consome demais afeta os demais",
        },
        mitigation: {
          es: "Cuotas de BigQuery por cuenta de servicio de cada cliente, límites de concurrencia por cliente y alertas de consumo.",
          en: "BigQuery quotas per client service account, per-client concurrency limits, and usage alerts.",
          pt: "Cotas do BigQuery por conta de serviço de cada cliente, limites de concorrência por cliente e alertas de consumo.",
        },
      },
      {
        risk: {
          es: "El developer token de Google Ads es uno solo para todos los clientes",
          en: "There is a single Google Ads developer token for all clients",
          pt: "O developer token do Google Ads é um só para todos os clientes",
        },
        mitigation: {
          es: "Su cuota diaria se comparte: el uso se mide por cliente y el orquestador limita las ejecuciones de cada uno. Si hace falta más, se pide el acceso estándar o un aumento a Google.",
          en: "Its daily quota is shared: usage is measured per client and the orchestrator limits each one's runs. If more is needed, we request Standard access or an increase from Google.",
          pt: "Sua cota diária é compartilhada: o uso é medido por cliente e o orquestrador limita as execuções de cada um. Se for preciso mais, solicita-se ao Google o acesso padrão ou um aumento.",
        },
      },
      {
        risk: {
          es: "Límite de 100 cuentas de servicio por proyecto",
          en: "Limit of 100 service accounts per project",
          pt: "Limite de 100 contas de serviço por projeto",
        },
        mitigation: {
          es: "Pedir un aumento antes de llegar a unos 80 clientes.",
          en: "Request an increase before reaching about 80 clients.",
          pt: "Solicitar um aumento antes de chegar a uns 80 clientes.",
        },
      },
    ],
  },
  {
    category: { es: "Operación", en: "Operations", pt: "Operação" },
    risks: [
      {
        risk: {
          es: "Un error afecta a todos los clientes a la vez",
          en: "A bug affects all clients at once",
          pt: "Um erro afeta todos os clientes ao mesmo tempo",
        },
        mitigation: {
          es: "Desarrollo y staging van en proyectos separados de producción. Se suman despliegues graduales, migraciones probadas con backup previo y la posibilidad de pausar los workers.",
          en: "Development and staging run in projects separate from production. On top of that: gradual deployments, migrations tested with a prior backup, and the ability to pause the workers.",
          pt: "Desenvolvimento e staging ficam em projetos separados da produção. Somam-se implantações graduais, migrações testadas com backup prévio e a possibilidade de pausar os workers.",
        },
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
  technicalDetailsTitle,
  children,
}: {
  id: SectionId;
  Icon: HeroIcon;
  title: string;
  intro?: ReactNode;
  technicalDetails?: string[];
  technicalDetailsTitle?: string;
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
              <SectionInfoButton title={technicalDetailsTitle ?? title} details={technicalDetails} />
            ) : null}
          </p>
        ) : null}
      </div>
      {children}
    </section>
  );
}

export default async function MultiClientPage() {
  const t = await getTranslations("multiClient");
  const l = await getL10n();
  const detailsTitle = (section: string) => t("technicalDetails.title", { section });

  return (
    <div className="space-y-20 py-16">
      <div>
        <nav aria-label={t("nav.ariaLabel")} className="flex flex-wrap gap-2">
          {SECTIONS.map(({ id, labelKey, Icon }) => (
            <SectionAnchorLink
              key={id}
              targetId={id}
              className="inline-flex items-center gap-1.5 rounded-full border border-foreground/10 bg-white/50 px-3.5 py-1.5 text-sm font-semibold text-foreground/60 backdrop-blur-sm transition-colors hover:border-brand/40 hover:text-brand"
            >
              <Icon className="h-4 w-4" />
              {t(`nav.${labelKey}`)}
            </SectionAnchorLink>
          ))}
        </nav>
      </div>

      <SectionBlock
        id="modelo"
        Icon={Squares2X2Icon}
        title={t("model.title")}
        intro={t("model.intro")}
        technicalDetails={t.raw("model.details") as string[]}
        technicalDetailsTitle={detailsTitle(t("model.title"))}
      >
        <div className="grid grid-cols-4 gap-4">
          {MODEL_PROPERTIES.map((property) => (
            <div
              key={property.title.es}
              className="rounded-xl border border-foreground/10 bg-white/50 px-5 py-4 backdrop-blur-sm"
            >
              <p className="text-sm font-semibold tracking-tight text-foreground">
                {l(property.title)}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-foreground/55">
                {l(property.description)}
              </p>
            </div>
          ))}
        </div>
      </SectionBlock>

      <SectionBlock
        id="arquitectura"
        Icon={CircleStackIcon}
        title={t("architecture.title")}
        intro={t("architecture.intro")}
        technicalDetails={t.raw("architecture.details") as string[]}
        technicalDetailsTitle={detailsTitle(t("architecture.title"))}
      >
        <ArchitectureTabs />
      </SectionBlock>

      <SectionBlock
        id="alta"
        Icon={UserPlusIcon}
        title={t("onboarding.title")}
        intro={t("onboarding.intro")}
      >
        <FlowDiagramDynamic diagramKey="provisioning" />
      </SectionBlock>

      <SectionBlock
        id="tokens"
        Icon={KeyIcon}
        title={t("tokens.title")}
        intro={t("tokens.intro")}
      >
        <FlowDiagramDynamic diagramKey="tokens" />
        <div className="overflow-hidden rounded-2xl border border-foreground/10 bg-white/50 backdrop-blur-sm">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-foreground/10 text-xs uppercase tracking-wide text-foreground/45">
                <th className="w-40 px-5 py-3 font-bold">{t("tokens.table.platform")}</th>
                <th className="px-5 py-3 font-bold">{t("tokens.table.access")}</th>
                <th className="px-5 py-3 font-bold">{t("tokens.table.stored")}</th>
                <th className="w-56 px-5 py-3 font-bold">{t("tokens.table.expiry")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-foreground/10">
              {PLATFORM_ACCESS.map((row) => (
                <tr key={row.platform}>
                  <td className="px-5 py-3.5 align-top font-semibold text-foreground">{row.platform}</td>
                  <td className="px-5 py-3.5 align-top leading-relaxed text-foreground/60">{l(row.access)}</td>
                  <td className="px-5 py-3.5 align-top leading-relaxed text-foreground/60">{l(row.stored)}</td>
                  <td className="px-5 py-3.5 align-top leading-relaxed text-foreground/60">{l(row.expiry)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="max-w-3xl text-sm leading-relaxed text-foreground/55">
          {t("tokens.ownCredentials")}
        </p>
      </SectionBlock>

      <SectionBlock
        id="permisos"
        Icon={ShieldCheckIcon}
        title={t("permissions.title")}
        intro={t("permissions.intro")}
      >
        <div className="space-y-3">
          <p className="text-sm font-semibold tracking-tight text-foreground/70">
            {t("permissions.delegation")}
          </p>
          <FlowDiagramDynamic diagramKey="delegation" />
        </div>
        <div className="space-y-3">
          <p className="text-sm font-semibold tracking-tight text-foreground/70">
            {t("permissions.accessCheck")}
          </p>
          <FlowDiagramDynamic diagramKey="accessCheck" />
        </div>
        <div className="space-y-3">
          <p className="text-sm font-semibold tracking-tight text-foreground/70">
            {t("permissions.matrix")}
          </p>
          <div className="overflow-hidden rounded-2xl border border-foreground/10 bg-white/50 backdrop-blur-sm">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-foreground/10 text-xs uppercase tracking-wide text-foreground/45">
                  <th className="w-1/3 px-5 py-3 font-bold">{t("permissions.action")}</th>
                  {ROLE_COLUMNS.map((role) => (
                    <th key={role.es} className="px-3 py-3 text-center font-bold">
                      {l(role)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-foreground/10">
                {ROLE_PERMISSIONS.map((row) => (
                  <tr key={row.action.es}>
                    <td className="px-5 py-3 font-semibold text-foreground">{l(row.action)}</td>
                    {row.permissions.map((permission, columnIndex) => (
                      <td key={ROLE_COLUMNS[columnIndex].es} className="px-3 py-3 text-center">
                        <RolePermissionCell
                          permission={permission}
                          l={l}
                          yesLabel={t("permissions.yes")}
                          noLabel={t("permissions.no")}
                        />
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
        title={t("costs.title")}
        intro={t("costs.intro")}
        technicalDetails={t.raw("costs.details") as string[]}
        technicalDetailsTitle={detailsTitle(t("costs.title"))}
      >
        <FlowDiagramDynamic diagramKey="cost" />
      </SectionBlock>

      <SectionBlock
        id="riesgos"
        Icon={ExclamationTriangleIcon}
        title={t("risks.title")}
      >
        <div className="overflow-hidden rounded-2xl border border-foreground/10 bg-white/50 backdrop-blur-sm">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-foreground/10 text-xs uppercase tracking-wide text-foreground/45">
                <th className="w-1/3 px-5 py-3 font-bold">{t("risks.risk")}</th>
                <th className="px-5 py-3 font-bold">{t("risks.mitigation")}</th>
              </tr>
            </thead>
            {RISK_GROUPS.map((group) => (
              <tbody key={group.category.es} className="divide-y divide-foreground/10 border-b border-foreground/10 last:border-b-0">
                <tr className="bg-foreground/[0.03]">
                  <th
                    colSpan={2}
                    scope="colgroup"
                    className="px-5 py-2.5 text-xs font-bold uppercase tracking-wide text-foreground/70"
                  >
                    {l(group.category)}
                  </th>
                </tr>
                {group.risks.map((row) => (
                  <tr key={row.risk.es}>
                    <td className="px-5 py-3.5 align-top font-semibold text-foreground">{l(row.risk)}</td>
                    <td className="px-5 py-3.5 align-top leading-relaxed text-foreground/60">
                      {l(row.mitigation)}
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
        title={t("releases.title")}
        intro={t("releases.intro")}
        technicalDetails={t.raw("releases.details") as string[]}
        technicalDetailsTitle={detailsTitle(t("releases.title"))}
      >
        <FlowDiagramDynamic diagramKey="releases" />
      </SectionBlock>
    </div>
  );
}
