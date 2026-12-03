import type { L10n, Locale } from "@/i18n/config";

export type ArchitectureHistoryEntry = {
  id: string;
  /** ISO date (YYYY-MM-DD) */
  date: string;
  author?: string;
  summary: L10n;
  description?: L10n;
  details?: L10n<string[]>;
};

// Static changelog for the architecture diagram. Append entries here and deploy
// to publish updates — no runtime persistence.
//
// Ordering: append new entries at the END of this array. The history modal
// reverses the list, so the latest entry renders on top.
//
// Scope: document only technical diagram changes (new/renamed components,
// edges, groups, node copy that describes infrastructure). Do not log hub UI
// changes (buttons, modals, popup layout, hover styling, etc.).
//
// Every text field is an L10n: write the entry in es, en and pt.
export const ARCHITECTURE_HISTORY: ArchitectureHistoryEntry[] = [
  {
    id: "2026-06-27-initial",
    date: "2026-06-27",
    summary: {
      es: "Diagrama interactivo inicial",
      en: "Initial interactive diagram",
      pt: "Diagrama interativo inicial",
    },
    description: {
      es: "UI en Cloud Run con SSO/IAP, logs, alertas, envío de campañas y captura de datos; Cloud SQL para usuarios, actividades, alertas y campañas; Cloud Scheduler y Cloud Functions de extracción (OSS, documentos, Google Ads, Meta, TikTok); Secret Manager, Service Account, Cloud Storage, OSS API, Teams, Gmail y plataformas de publicidad.",
      en: "UI on Cloud Run with SSO/IAP, logs, alerts, campaign deployment and data capture; Cloud SQL for users, activities, alerts and campaigns; Cloud Scheduler and extraction Cloud Functions (OSS, documents, Google Ads, Meta, TikTok); Secret Manager, Service Account, Cloud Storage, OSS API, Teams, Gmail and advertising platforms.",
      pt: "UI no Cloud Run com SSO/IAP, logs, alertas, envio de campanhas e captura de dados; Cloud SQL para usuários, atividades, alertas e campanhas; Cloud Scheduler e Cloud Functions de extração (OSS, documentos, Google Ads, Meta, TikTok); Secret Manager, Service Account, Cloud Storage, OSS API, Teams, Gmail e plataformas de publicidade.",
    },
  },
  {
    id: "2026-07-01-refinements",
    date: "2026-07-01",
    summary: {
      es: "HTTP Load Balancer + WAF",
      en: "HTTP Load Balancer + WAF",
      pt: "HTTP Load Balancer + WAF",
    },
    description: {
      es: "Se modeló el camino de entrada a la UI en producción: el equipo accede por internet hacia un HTTPS Load Balancer, que termina TLS y concentra el tráfico antes de Cloud Run; Cloud Armor (WAF) filtra requests maliciosos; IAP autentica al usuario; y recién ahí el request llega a la app en Cloud Run. Es el patrón habitual en GCP para herramientas internas: sin load balancer no se monta el WAF en el borde, y en producción el acceso no usa la URL automática *.run.app sino el dominio del load balancer.",
      en: "Modeled the production entry path to the UI: the team accesses over the internet through an HTTPS Load Balancer, which terminates TLS and concentrates traffic before Cloud Run; Cloud Armor (WAF) filters malicious requests; IAP authenticates the user; and only then does the request reach the app on Cloud Run. This is the usual GCP pattern for internal tools: without a load balancer the WAF can't be mounted at the edge, and in production access doesn't use the automatic *.run.app URL but the load balancer's domain.",
      pt: "Foi modelado o caminho de entrada para a UI em produção: o time acessa pela internet até um HTTPS Load Balancer, que termina o TLS e concentra o tráfego antes do Cloud Run; o Cloud Armor (WAF) filtra requests maliciosos; o IAP autentica o usuário; e só então o request chega à app no Cloud Run. É o padrão habitual em GCP para ferramentas internas: sem load balancer não é possível montar o WAF na borda, e em produção o acesso não usa a URL automática *.run.app, e sim o domínio do load balancer.",
    },
  },
  {
    id: "2026-07-01-gke-ui",
    date: "2026-07-01",
    summary: {
      es: "UI: Cloud Run → Kubernetes (GKE)",
      en: "UI: Cloud Run → Kubernetes (GKE)",
      pt: "UI: Cloud Run → Kubernetes (GKE)",
    },
    description: {
      es: "Decisión de negocio del equipo de infraestructura de Falabella: la UI de MediaLab OS dejará de correr en Cloud Run y pasará a Kubernetes (GKE). El motivo original para elegir Cloud Run era técnico-operativo — escala a cero, cobro por request y sin clústeres que mantener, adecuado para una herramienta interna de tráfico intermitente frente a una VM o GKE. La migración responde al estándar de plataforma de Falabella, no a un cambio funcional de la aplicación. El clúster, el despliegue y la operación quedan a cargo del equipo de infraestructura de Falabella; MediaLab OS mantiene la misma imagen Docker y lógica de negocio.",
      en: "A business decision by Falabella's infrastructure team: the MediaLab OS UI will stop running on Cloud Run and move to Kubernetes (GKE). The original reason for choosing Cloud Run was technical and operational — scale to zero, per-request billing and no clusters to maintain, a good fit for an internal tool with intermittent traffic compared with a VM or GKE. The migration follows Falabella's platform standard, not a functional change in the application. Falabella's infrastructure team owns the cluster, deployment and operations; MediaLab OS keeps the same Docker image and business logic.",
      pt: "Decisão de negócio do time de infraestrutura da Falabella: a UI do MediaLab OS deixará de rodar no Cloud Run e passará para Kubernetes (GKE). O motivo original para escolher o Cloud Run era técnico-operacional — escala a zero, cobrança por request e nenhum cluster para manter, adequado para uma ferramenta interna de tráfego intermitente em comparação com uma VM ou o GKE. A migração atende ao padrão de plataforma da Falabella, não a uma mudança funcional da aplicação. O cluster, o deploy e a operação ficam a cargo do time de infraestrutura da Falabella; o MediaLab OS mantém a mesma imagem Docker e a mesma lógica de negócio.",
    },
    details: {
      es: [
        "Alcance: solo el contenedor de la UI (Next.js + API routes). Cloud Functions, Cloud Scheduler, Cloud SQL y el resto del diagrama no cambian.",
        "Borde de acceso sin cambios: HTTPS Load Balancer → Cloud Armor (WAF) → SSO / IAP → backend en GKE (en lugar de Cloud Run).",
        "Pendiente de definir por infraestructura: variante de GKE (Standard o Autopilot) y réplicas mínimas.",
      ],
      en: [
        "Scope: only the UI container (Next.js + API routes). Cloud Functions, Cloud Scheduler, Cloud SQL and the rest of the diagram don't change.",
        "Access edge unchanged: HTTPS Load Balancer → Cloud Armor (WAF) → SSO / IAP → backend on GKE (instead of Cloud Run).",
        "Pending infrastructure decision: GKE variant (Standard or Autopilot) and minimum replicas.",
      ],
      pt: [
        "Escopo: apenas o contêiner da UI (Next.js + API routes). Cloud Functions, Cloud Scheduler, Cloud SQL e o resto do diagrama não mudam.",
        "Borda de acesso sem mudanças: HTTPS Load Balancer → Cloud Armor (WAF) → SSO / IAP → backend no GKE (em vez do Cloud Run).",
        "Pendente de definição pela infraestrutura: variante do GKE (Standard ou Autopilot) e réplicas mínimas.",
      ],
    },
  },
];

const DATE_LOCALES: Record<Locale, string> = {
  es: "es-AR",
  en: "en-US",
  pt: "pt-BR",
};

export function formatArchitectureHistoryDate(value: string, locale: Locale) {
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) {
    return value;
  }

  return new Intl.DateTimeFormat(DATE_LOCALES[locale], {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}
