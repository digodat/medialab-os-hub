"use client";

import { useEffect, useId, useRef } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { useLocale, useTranslations } from "next-intl";

import { RoadmapDialogShell } from "@/components/roadmap/roadmap-dialog-shell";
import type { RoadmapBarItem } from "@/components/roadmap/roadmap-types";
import { cn } from "@/lib/utils";
import { STATUS_STYLES } from "@/lib/roadmap/roadmap-data";

export function RoadmapTaskDialog({
  bar,
  onClose,
}: {
  bar: RoadmapBarItem | null;
  onClose: () => void;
}) {
  const locale = useLocale();
  const t = useTranslations("roadmap.task");
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!bar) {
      return;
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    const frame = requestAnimationFrame(() => dialogRef.current?.focus());

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      cancelAnimationFrame(frame);
    };
  }, [bar, onClose]);

  if (!bar) {
    return null;
  }

  const styles = STATUS_STYLES[bar.status];

  return (
    <RoadmapDialogShell
      open
      onClose={onClose}
      titleId={titleId}
      dialogRef={dialogRef}
      className="max-w-[min(92%,32rem)]"
      header={
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <h2
              id={titleId}
              className="text-lg font-semibold tracking-tight text-foreground"
            >
              {bar.title}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium",
                  styles.bar,
                )}
              >
                <span className={cn("h-1.5 w-1.5 rounded-full", styles.dot)} />
                {styles.label[locale]}
              </span>
              {bar.owner ? (
                <span className="inline-flex items-center rounded-full border border-foreground/15 bg-foreground/5 px-2 py-0.5 text-xs font-medium text-foreground/70">
                  {t("owner", { owner: bar.owner })}
                </span>
              ) : null}
            </div>
          </div>
          <button
            type="button"
            aria-label={t("close")}
            onClick={onClose}
            className="rounded-full p-1.5 text-foreground/40 transition-colors hover:bg-foreground/5 hover:text-foreground"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>
      }
    >
      <dl className="space-y-3 text-sm">
        <div className="flex gap-3">
          <dt className="w-24 shrink-0 text-foreground/45">{t("area")}</dt>
          <dd className="text-foreground">{bar.groupName}</dd>
        </div>
        <div className="flex gap-3">
          <dt className="w-24 shrink-0 text-foreground/45">{t("period")}</dt>
          <dd className="text-foreground">{bar.rangeLabel}</dd>
        </div>
        {bar.dependencies.length > 0 ? (
          <div className="flex gap-3">
            <dt className="w-24 shrink-0 text-foreground/45">{t("dependsOn")}</dt>
            <dd className="text-foreground">{bar.dependencies.join(", ")}</dd>
          </div>
        ) : null}
      </dl>

      <div className="mt-4 border-t border-foreground/10 pt-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-foreground/45">
          {t("subtasks")}
        </p>
        <ul className="space-y-2 text-sm leading-relaxed text-foreground/70">
          {bar.detail.map((item, index) => (
            <li key={index} className="flex gap-2.5">
              <span
                aria-hidden="true"
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-foreground/30"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </RoadmapDialogShell>
  );
}
