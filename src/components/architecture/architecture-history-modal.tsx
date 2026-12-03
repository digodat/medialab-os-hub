"use client";

import { useEffect, useId, useRef } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { useLocale, useTranslations } from "next-intl";
import { useL10n } from "@/i18n/use-l10n";
import {
  ARCHITECTURE_HISTORY,
  formatArchitectureHistoryDate,
  type ArchitectureHistoryEntry,
} from "@/lib/architecture/architecture-history";

const HISTORY_ENTRIES = [...ARCHITECTURE_HISTORY].reverse();

export function ArchitectureHistoryModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const t = useTranslations("architecture.history");
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) {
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
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
      <button
        type="button"
        tabIndex={-1}
        aria-label={t("close")}
        className="absolute inset-0"
        onClick={onClose}
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="relative z-10 flex max-h-[min(80vh,640px)] w-full max-w-lg flex-col rounded-2xl border border-foreground/10 bg-white shadow-xl shadow-foreground/10 outline-none"
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-foreground/8 px-6 py-5">
          <h2
            id={titleId}
            className="font-heading text-lg font-semibold tracking-tight text-foreground"
          >
            {t("title")}
          </h2>
          <button
            type="button"
            aria-label={t("close")}
            onClick={onClose}
            className="rounded-full p-1.5 text-foreground/40 transition-colors hover:bg-foreground/5 hover:text-foreground"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-4 [scrollbar-gutter:stable]">
          {HISTORY_ENTRIES.length > 0 ? (
            <ol className="space-y-3">
              {HISTORY_ENTRIES.map((entry) => (
                <HistoryEntryCard key={entry.id} entry={entry} />
              ))}
            </ol>
          ) : (
            <p className="py-8 text-center text-sm text-foreground/45">
              {t("empty")}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function HistoryEntryCard({ entry }: { entry: ArchitectureHistoryEntry }) {
  const locale = useLocale();
  const l = useL10n();
  const details = entry.details ? l(entry.details) : [];
  return (
    <li className="rounded-xl border border-foreground/8 bg-white/60 px-4 py-3">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-foreground/55">
        <time dateTime={entry.date} className="font-semibold text-foreground/70">
          {formatArchitectureHistoryDate(entry.date, locale)}
        </time>
        {entry.author ? (
          <>
            <span className="text-foreground/30">·</span>
            <span>{entry.author}</span>
          </>
        ) : null}
      </div>
      <p className="mt-1.5 text-sm font-medium leading-snug text-foreground">
        {l(entry.summary)}
      </p>
      {entry.description ? (
        <p className="mt-2 text-xs leading-relaxed text-foreground/60">
          {l(entry.description)}
        </p>
      ) : null}
      {details.length > 0 ? (
        <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-foreground/60">
          {details.map((detail) => (
            <li key={detail} className="flex gap-2">
              <span
                aria-hidden
                className="mt-[0.45em] h-1 w-1 shrink-0 rounded-full bg-brand/70"
              />
              <span>{detail}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}
