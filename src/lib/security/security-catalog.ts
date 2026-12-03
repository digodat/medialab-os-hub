import type { L10n } from "@/i18n/config";
import type { Severity } from "@/lib/security/security-status";

export type CategoryKey =
  | "iam"
  | "secrets"
  | "deps"
  | "platform"
  | "data"
  | "ops";

export type SecurityFinding = {
  id: string;
  severity: Severity;
  category: CategoryKey;
  title: string;
  detail: string;
};

export type NumberedSecurityFinding = SecurityFinding & {
  number: number;
  code: string;
};

// Categories stay in code: they are structural and rarely change. The findings
// themselves live in Firestore. Each category has a single-letter prefix used
// to build the human-facing identifier (e.g. "P01"). Letters are part of the
// persisted codes, so they stay the same in every locale.
export const SECURITY_CATEGORIES: {
  key: CategoryKey;
  name: L10n;
  letter: string;
}[] = [
  {
    key: "iam",
    name: {
      es: "Identidad y control de acceso",
      en: "Identity and access control",
      pt: "Identidade e controle de acesso",
    },
    letter: "I",
  },
  {
    key: "secrets",
    name: {
      es: "Gestión de secretos y credenciales",
      en: "Secrets and credentials management",
      pt: "Gestão de segredos e credenciais",
    },
    letter: "S",
  },
  {
    key: "deps",
    name: {
      es: "Dependencias y cadena de suministro",
      en: "Dependencies and supply chain",
      pt: "Dependências e cadeia de suprimentos",
    },
    letter: "D",
  },
  {
    key: "platform",
    name: {
      es: "Configuración y hardening de la plataforma",
      en: "Platform configuration and hardening",
      pt: "Configuração e hardening da plataforma",
    },
    letter: "P",
  },
  {
    key: "data",
    name: {
      es: "Validación de entrada y protección de datos",
      en: "Input validation and data protection",
      pt: "Validação de entrada e proteção de dados",
    },
    letter: "V",
  },
  {
    key: "ops",
    name: {
      es: "Observabilidad, abuso y calidad de código",
      en: "Observability, abuse, and code quality",
      pt: "Observabilidade, abuso e qualidade de código",
    },
    letter: "O",
  },
];

const CATEGORY_LETTERS = new Map<CategoryKey, string>(
  SECURITY_CATEGORIES.map((category) => [category.key, category.letter]),
);

// Builds the human-facing identifier: the category letter followed by the
// zero-padded sequential number (e.g. "P01").
export function formatFindingCode(finding: {
  category: CategoryKey;
  number: number;
}): string {
  const letter = CATEGORY_LETTERS.get(finding.category) ?? "";
  return `${letter}${String(finding.number).padStart(2, "0")}`;
}

export const SEVERITY_VALUES: Severity[] = [
  "CRÍTICO",
  "ALTO",
  "MEDIO",
  "BAJO",
  "OK",
];

const CATEGORY_KEYS = new Set<string>(
  SECURITY_CATEGORIES.map((category) => category.key),
);

const SEVERITY_SET = new Set<string>(SEVERITY_VALUES);

export function isCategoryKey(value: unknown): value is CategoryKey {
  return typeof value === "string" && CATEGORY_KEYS.has(value);
}

export function isSeverity(value: unknown): value is Severity {
  return typeof value === "string" && SEVERITY_SET.has(value);
}
