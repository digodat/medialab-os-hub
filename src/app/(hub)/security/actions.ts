"use server";

import { headers } from "next/headers";
import { getTranslations } from "next-intl/server";

import {
  type CategoryKey,
  isCategoryKey,
  isSeverity,
} from "@/lib/security/security-catalog";
import {
  SecurityPersistenceError,
  appendSecurityChange,
  getSecurityRequesterEmail,
  upsertFinding,
} from "@/lib/security/security-persistence";
import {
  type SecurityChangeKind,
  type SecurityHistoryEntry,
  type Severity,
  type TaskStatus,
  isTaskStatus,
  isValidHistoryDate,
} from "@/lib/security/security-status";

export type AppendSecurityChangeResult =
  | {
      success: true;
      entry: SecurityHistoryEntry;
      currentStatus: TaskStatus;
    }
  | {
      success: false;
      error: string;
    };

export type UpsertFindingResult =
  | {
      success: true;
      findingId: string;
    }
  | {
      success: false;
      error: string;
    };

type ErrorTranslator = (key: "notFound" | "duplicateId") => string;

// Persistence errors carry Spanish messages; map the user-facing ones by
// status code and keep technical ones (e.g. missing config) as they are.
function persistenceErrorMessage(
  error: SecurityPersistenceError,
  t: ErrorTranslator,
) {
  if (error.status === 404) return t("notFound");
  if (error.status === 409) return t("duplicateId");
  return error.message;
}

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

export async function appendSecurityChangeAction(payload: {
  findingId: string;
  status: TaskStatus;
  reason: string;
  date: string;
  mode: SecurityChangeKind;
}): Promise<AppendSecurityChangeResult> {
  const t = await getTranslations("security.errors");
  const findingId = payload.findingId.trim();

  if (!findingId) {
    return {
      success: false,
      error: t("notFound"),
    };
  }

  if (!isTaskStatus(payload.status)) {
    return {
      success: false,
      error: t("invalidStatus"),
    };
  }

  const kind: SecurityChangeKind =
    payload.mode === "note" ? "note" : "status";

  const reason = payload.reason.trim();

  if (!reason) {
    return {
      success: false,
      error: t("reasonRequired"),
    };
  }

  if (!isValidHistoryDate(payload.date)) {
    return {
      success: false,
      error: t("invalidDate"),
    };
  }

  try {
    const requestHeaders = await headers();
    const author = await getSecurityRequesterEmail(requestHeaders);
    const entry = await appendSecurityChange({
      findingId,
      status: payload.status,
      reason,
      date: payload.date,
      author,
      kind,
    });

    return {
      success: true,
      entry,
      currentStatus: payload.status,
    };
  } catch (error) {
    console.error("Security change persistence failed", error);

    if (error instanceof SecurityPersistenceError) {
      return {
        success: false,
        error: persistenceErrorMessage(error, t),
      };
    }

    return {
      success: false,
      error: t("saveChangeFailed"),
    };
  }
}

export async function upsertSecurityFindingAction(payload: {
  id?: string;
  severity: Severity;
  category: CategoryKey;
  title: string;
  detail: string;
}): Promise<UpsertFindingResult> {
  const t = await getTranslations("security.errors");
  const title = payload.title.trim();
  const detail = payload.detail.trim();

  if (!isSeverity(payload.severity)) {
    return { success: false, error: t("invalidSeverity") };
  }

  if (!isCategoryKey(payload.category)) {
    return { success: false, error: t("invalidCategory") };
  }

  if (!title) {
    return { success: false, error: t("titleRequired") };
  }

  if (!detail) {
    return { success: false, error: t("detailRequired") };
  }

  const existingId = payload.id?.trim();
  const isNew = !existingId;
  // For new findings derive a readable id from the title, falling back to a
  // random suffix to avoid collisions.
  const id =
    existingId ||
    `${slugify(title) || "finding"}-${crypto.randomUUID().slice(0, 8)}`;

  try {
    await upsertFinding(
      { id, severity: payload.severity, category: payload.category, title, detail },
      isNew,
    );

    return { success: true, findingId: id };
  } catch (error) {
    console.error("Security finding upsert failed", error);

    if (error instanceof SecurityPersistenceError) {
      return { success: false, error: persistenceErrorMessage(error, t) };
    }

    return {
      success: false,
      error: t("saveFindingFailed"),
    };
  }
}
