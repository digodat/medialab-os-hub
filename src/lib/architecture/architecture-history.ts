export type ArchitectureHistoryEntry = {
  id: string;
  /** ISO date (YYYY-MM-DD) */
  date: string;
  author?: string;
  summary: string;
  description?: string;
  details?: string[];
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
export const ARCHITECTURE_HISTORY: ArchitectureHistoryEntry[] = [
  {
    id: "2026-06-27-initial",
    date: "2026-06-27",
    summary: "Diagrama interactivo inicial",
    description:
      "UI en Cloud Run con SSO/IAP, logs, alertas, envío de campañas y captura de datos; Cloud SQL para usuarios, actividades, alertas y campañas; Cloud Scheduler y Cloud Functions de extracción (OSS, documentos, Google Ads, Meta, TikTok); Secret Manager, Service Account, Cloud Storage, OSS API, Teams, Gmail y plataformas de publicidad.",
  },
  {
    id: "2026-07-01-refinements",
    date: "2026-07-01",
    summary: "HTTP Load Balancer + WAF",
    description:
      "Se modeló el camino de entrada a la UI en producción: el equipo accede por internet hacia un HTTPS Load Balancer, que termina TLS y concentra el tráfico antes de Cloud Run; Cloud Armor (WAF) filtra requests maliciosos; IAP autentica al usuario; y recién ahí el request llega a la app en Cloud Run. Es el patrón habitual en GCP para herramientas internas: sin load balancer no se monta el WAF en el borde, y en producción el acceso no usa la URL automática *.run.app sino el dominio del load balancer.",
  },
  {
    id: "2026-07-01-gke-ui",
    date: "2026-07-01",
    summary: "UI: Cloud Run → Kubernetes (GKE)",
    description:
      "Decisión de negocio del equipo de infraestructura de Falabella: la UI de MediaLab OS dejará de correr en Cloud Run y pasará a Kubernetes (GKE). El motivo original para elegir Cloud Run era técnico-operativo — escala a cero, cobro por request y sin clústeres que mantener, adecuado para una herramienta interna de tráfico intermitente frente a una VM o GKE. La migración responde al estándar de plataforma de Falabella, no a un cambio funcional de la aplicación. El clúster, el despliegue y la operación quedan a cargo del equipo de infraestructura de Falabella; MediaLab OS mantiene la misma imagen Docker y lógica de negocio.",
    details: [
      "Alcance: solo el contenedor de la UI (Next.js + API routes). Cloud Functions, Cloud Scheduler, Cloud SQL y el resto del diagrama no cambian.",
      "Borde de acceso sin cambios: HTTPS Load Balancer → Cloud Armor (WAF) → SSO / IAP → backend en GKE (en lugar de Cloud Run).",
      "Pendiente de definir por infraestructura: variante de GKE (Standard o Autopilot) y réplicas mínimas.",
    ],
  },
];

export function formatArchitectureHistoryDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) {
    return value;
  }

  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}
