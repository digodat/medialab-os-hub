"use client";

import type { ReactNode, RefObject } from "react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

type RoadmapDialogShellProps = {
  open: boolean;
  onClose: () => void;
  titleId: string;
  dialogRef: RefObject<HTMLDivElement | null>;
  header: ReactNode;
  children: ReactNode;
  className?: string;
};

export function RoadmapDialogShell({
  open,
  onClose,
  titleId,
  dialogRef,
  header,
  children,
  className,
}: RoadmapDialogShellProps) {
  const t = useTranslations("roadmap.task");

  if (!open) {
    return null;
  }

  return (
    <div className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        tabIndex={-1}
        aria-label={t("close")}
        className="pointer-events-auto absolute inset-0"
        onClick={onClose}
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn(
          "pointer-events-auto relative z-10 flex max-h-[88%] w-full max-w-[min(92%,40rem)] flex-col overflow-hidden rounded-2xl border border-foreground/10 bg-white shadow-xl shadow-foreground/10 outline-none",
          className,
        )}
      >
        <div className="shrink-0 border-b border-foreground/10 px-5 py-4">
          {header}
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4 [scrollbar-gutter:stable]">
          {children}
        </div>
      </div>
    </div>
  );
}
