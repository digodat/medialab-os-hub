import { connection } from "next/server";
import { getTranslations } from "next-intl/server";

import { SecurityConnectionError } from "@/components/security/security-connection-error";
import { TaskList } from "@/components/security/task-list";
import type { NumberedSecurityFinding } from "@/lib/security/security-catalog";
import { getAllSecurityFindings } from "@/lib/security/security-persistence";
import type { SecurityFindingRecord } from "@/lib/security/security-status";

export async function SecurityContent() {
  await connection();

  try {
    const findingsWithState = await getAllSecurityFindings();
    const findings: NumberedSecurityFinding[] = findingsWithState.map(
      (item) => item.finding,
    );
    const initialRecords: Record<string, SecurityFindingRecord> = {};

    for (const item of findingsWithState) {
      if (item.record) {
        initialRecords[item.finding.id] = item.record;
      }
    }

    return <TaskList findings={findings} initialRecords={initialRecords} />;
  } catch (error) {
    const t = await getTranslations("security.connectionError");
    const detail = error instanceof Error ? error.message : t("unknown");

    return <SecurityConnectionError detail={detail} />;
  }
}
