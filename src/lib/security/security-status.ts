import type { L10n, Locale } from "@/i18n/config";

export type TaskStatus =
  | "Finalizada"
  | "En proceso"
  | "Despriorizada"
  | "No Aplica"
  | "No comenzada";

export type Severity = "CRÍTICO" | "ALTO" | "MEDIO" | "BAJO" | "OK";

// Status and severity values are persisted ids in Firestore (Spanish); only
// their display labels are localized.
export const TASK_STATUS_LABELS: Record<TaskStatus, L10n> = {
  Finalizada: { es: "Finalizada", en: "Done", pt: "Concluída" },
  "En proceso": { es: "En proceso", en: "In progress", pt: "Em andamento" },
  Despriorizada: { es: "Despriorizada", en: "Deprioritized", pt: "Despriorizada" },
  "No Aplica": { es: "No Aplica", en: "Not applicable", pt: "Não se aplica" },
  "No comenzada": { es: "No comenzada", en: "Not started", pt: "Não iniciada" },
};

export const SEVERITY_LABELS: Record<Severity, L10n> = {
  CRÍTICO: { es: "CRÍTICO", en: "CRITICAL", pt: "CRÍTICO" },
  ALTO: { es: "ALTO", en: "HIGH", pt: "ALTO" },
  MEDIO: { es: "MEDIO", en: "MEDIUM", pt: "MÉDIO" },
  BAJO: { es: "BAJO", en: "LOW", pt: "BAIXO" },
  OK: { es: "OK", en: "OK", pt: "OK" },
};

// Intl locale per app locale; keeps the Rioplatense date format for Spanish.
const DATE_LOCALES: Record<Locale, string> = {
  es: "es-AR",
  en: "en-US",
  pt: "pt-BR",
};

export type SecurityChangeKind = "status" | "note";

export type SecurityHistoryEntry = {
  id: string;
  status: TaskStatus;
  previousStatus?: TaskStatus | null;
  kind?: SecurityChangeKind;
  reason: string;
  author: string;
  date: string;
  createdAt: string;
};

export type AnnotatedHistoryEntry = {
  entry: SecurityHistoryEntry;
  kind: SecurityChangeKind;
  previousStatus: TaskStatus;
};

export type SecurityFindingRecord = {
  findingId: string;
  currentStatus: TaskStatus;
  updatedAt: string;
  history: SecurityHistoryEntry[];
};

const TASK_STATUSES: TaskStatus[] = [
  "Finalizada",
  "En proceso",
  "Despriorizada",
  "No Aplica",
  "No comenzada",
];

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function isTaskStatus(value: unknown): value is TaskStatus {
  return (
    typeof value === "string" &&
    TASK_STATUSES.includes(value as TaskStatus)
  );
}

export function getDefaultStatusForSeverity(severity: Severity): TaskStatus {
  return severity === "OK" ? "No Aplica" : "No comenzada";
}

export function isValidHistoryDate(value: string) {
  if (!DATE_PATTERN.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const parsed = new Date(year, month - 1, day);

  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

export function getTodayDateInputValue() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function formatDisplayDate(value: string, locale: Locale = "es") {
  if (!isValidHistoryDate(value)) {
    return value;
  }

  const [year, month, day] = value.split("-").map(Number);
  const parsed = new Date(year, month - 1, day);

  return new Intl.DateTimeFormat(DATE_LOCALES[locale], {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

export function getLatestHistoryEntry(record?: SecurityFindingRecord | null) {
  if (!record?.history.length) {
    return null;
  }

  return record.history[record.history.length - 1] ?? null;
}

// Annotates a chronological history list, resolving for each entry whether it
// was a status change (with its previous status) or just a comment. Persisted
// `kind` / `previousStatus` are used when available; otherwise both are derived
// from the status sequence so legacy entries still render correctly.
export function annotateSecurityHistory(
  history: SecurityHistoryEntry[],
  severity: Severity,
): AnnotatedHistoryEntry[] {
  let runningStatus = getDefaultStatusForSeverity(severity);

  return history.map((entry) => {
    const previousStatus = entry.previousStatus ?? runningStatus;
    const kind: SecurityChangeKind =
      entry.kind ?? (entry.status === previousStatus ? "note" : "status");

    runningStatus = entry.status;

    return { entry, kind, previousStatus };
  });
}
