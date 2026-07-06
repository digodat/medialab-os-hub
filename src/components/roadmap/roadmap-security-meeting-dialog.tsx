"use client";

import { useEffect, useId, useRef } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";

import { RoadmapDialogShell } from "@/components/roadmap/roadmap-dialog-shell";
import { cn } from "@/lib/utils";
import {
  SECURITY_MEETING_MINUTA,
  type SecurityMeetingTable,
} from "@/lib/roadmap/security-meeting-minuta";

function MinutaTable({ table }: { table: SecurityMeetingTable }) {
  const ownerColumn = table.headers.at(-1) === "Owner";

  return (
    <div className="overflow-x-auto rounded-xl border border-foreground/10">
      <table className="w-full min-w-[28rem] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-foreground/10 bg-foreground/[0.03]">
            {table.headers.map((header, index) => (
              <th
                key={index}
                className={cn(
                  "px-3 py-2.5 text-xs font-semibold uppercase tracking-wide text-foreground/55",
                  index === 0 && "w-16",
                  ownerColumn && index === table.headers.length - 1 && "w-44",
                )}
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, rowIndex) => (
            <tr
              key={rowIndex}
              className="border-b border-foreground/8 last:border-b-0"
            >
              {row.map((cell, cellIndex) => (
                <td
                  key={cellIndex}
                  className={cn(
                    "px-3 py-2.5 align-top text-foreground/75",
                    cellIndex === 0 && "font-medium text-foreground",
                    ownerColumn &&
                      cellIndex === row.length - 1 &&
                      "font-medium text-blue-700",
                  )}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function RoadmapSecurityMeetingDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const minuta = SECURITY_MEETING_MINUTA;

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

  return (
    <RoadmapDialogShell
      open={open}
      onClose={onClose}
      titleId={titleId}
      dialogRef={dialogRef}
      header={
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <h2
              id={titleId}
              className="text-lg font-semibold tracking-tight text-foreground"
            >
              {minuta.title}
            </h2>
            <p className="text-sm text-foreground/60">{minuta.subtitle}</p>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full border border-blue-600/20 bg-blue-600/10 px-2 py-0.5 text-xs font-medium text-blue-700">
                {minuta.dateLabel}
              </span>
              <span className="inline-flex items-center rounded-full border border-foreground/15 bg-foreground/5 px-2 py-0.5 text-xs font-medium text-foreground/65">
                Minuta: {minuta.author}
              </span>
            </div>
          </div>
          <button
            type="button"
            aria-label="Cerrar"
            onClick={onClose}
            className="rounded-full p-1.5 text-foreground/40 transition-colors hover:bg-foreground/5 hover:text-foreground"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="space-y-3 text-sm leading-relaxed text-foreground/75">
          {minuta.intro.split("\n\n").map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>

        <section className="rounded-xl border border-blue-600/15 bg-blue-600/[0.06] p-4">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-blue-800">
            TL;DR
          </h3>
          <ul className="space-y-2 text-sm leading-relaxed text-foreground/75">
            {minuta.tldr.map((item, index) => (
              <li key={index} className="flex gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600/50"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {minuta.sections.map((section) => (
          <section key={section.title} className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">
              {section.title}
            </h3>
            {section.intro ? (
              <p className="text-sm leading-relaxed text-foreground/75">
                {section.intro}
              </p>
            ) : null}
            {section.table ? <MinutaTable table={section.table} /> : null}
            {section.bullets ? (
              <ul className="space-y-2 text-sm leading-relaxed text-foreground/75">
                {section.bullets.map((item, index) => (
                  <li key={index} className="flex gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-foreground/30"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}

        <div className="space-y-2 border-t border-foreground/10 pt-4 text-sm leading-relaxed text-foreground/70">
          {minuta.closing.split("\n\n").map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
          <p className="font-medium text-foreground">{minuta.author}</p>
        </div>
      </div>
    </RoadmapDialogShell>
  );
}
