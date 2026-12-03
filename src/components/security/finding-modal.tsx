"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ChevronDownIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { useTranslations } from "next-intl";

import { SuccessCheck } from "@/components/ui/success-check";
import { useL10n } from "@/i18n/use-l10n";
import {
  type CategoryKey,
  SECURITY_CATEGORIES,
  SEVERITY_VALUES,
} from "@/lib/security/security-catalog";
import { SEVERITY_LABELS, type Severity } from "@/lib/security/security-status";

export type FindingFormValues = {
  severity: Severity;
  category: CategoryKey;
  title: string;
  detail: string;
};

type FindingModalProps = {
  open: boolean;
  mode: "create" | "edit";
  findingCode?: string;
  initialValues?: FindingFormValues;
  isSubmitting: boolean;
  showSuccess: boolean;
  errorMessage?: string | null;
  onClose: () => void;
  onSubmit: (values: FindingFormValues) => void;
};

const EMPTY_VALUES: FindingFormValues = {
  severity: "MEDIO",
  category: "platform",
  title: "",
  detail: "",
};

function getFocusableElements(container: HTMLElement) {
  return Array.from(
    container.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  ).filter(
    (element) =>
      element.offsetParent !== null || element.getClientRects().length > 0,
  );
}

export function FindingModal({
  open,
  mode,
  findingCode,
  initialValues,
  isSubmitting,
  showSuccess,
  errorMessage,
  onClose,
  onSubmit,
}: FindingModalProps) {
  const t = useTranslations("security.findingModal");
  const l = useL10n();
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const firstFieldRef = useRef<HTMLSelectElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const [values, setValues] = useState<FindingFormValues>(EMPTY_VALUES);

  useEffect(() => {
    if (!open) {
      return;
    }

    setValues(initialValues ?? EMPTY_VALUES);
  }, [initialValues, open]);

  useEffect(() => {
    if (!open) {
      const previous = previousFocusRef.current;
      if (
        previous &&
        typeof previous.focus === "function" &&
        document.contains(previous)
      ) {
        previous.focus();
      }
      previousFocusRef.current = null;
      return;
    }

    previousFocusRef.current = document.activeElement as HTMLElement | null;

    const frame = requestAnimationFrame(() => {
      if (showSuccess) {
        successRef.current?.focus();
        return;
      }

      firstFieldRef.current?.focus();
    });

    return () => cancelAnimationFrame(frame);
  }, [open, showSuccess]);

  useEffect(() => {
    if (!open) {
      return;
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isSubmitting) {
        onClose();
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const dialog = dialogRef.current;
      if (!dialog) {
        return;
      }

      const focusable = getFocusableElements(dialog);
      if (focusable.length === 0) {
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey) {
        if (active === first || !dialog.contains(active)) {
          event.preventDefault();
          last.focus();
        }
        return;
      }

      if (active === last || !dialog.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isSubmitting, onClose, open]);

  if (!open) {
    return null;
  }

  const fieldClass =
    "w-full rounded-xl border border-foreground/10 bg-white px-3 py-2.5 text-sm text-foreground placeholder:text-foreground/35 outline-none transition-colors focus:border-brand disabled:opacity-60";
  const selectClass = `${fieldClass} appearance-none pr-9`;
  const labelClass =
    "mb-2 block text-xs font-semibold uppercase tracking-wide text-foreground/45";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
      <button
        type="button"
        tabIndex={-1}
        aria-label={t("close")}
        className="absolute inset-0 bg-foreground/20 backdrop-blur-[2px]"
        onClick={() => {
          if (!isSubmitting) {
            onClose();
          }
        }}
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 w-full max-w-lg rounded-2xl border border-foreground/10 bg-white p-6 shadow-xl shadow-foreground/10"
      >
        {showSuccess ? (
          <div
            ref={successRef}
            tabIndex={-1}
            className="flex flex-col items-center justify-center gap-4 py-8 text-center outline-none"
          >
            <SuccessCheck className="text-[64px] text-emerald-600" />
            <p className="text-base font-semibold text-foreground">
              {mode === "create" ? t("created") : t("updated")}
            </p>
          </div>
        ) : (
          <>
            <div className="mb-5 flex items-start justify-between gap-4">
              <div className="flex items-center gap-2">
                <h2
                  id={titleId}
                  className="text-lg font-semibold tracking-tight text-foreground"
                >
                  {mode === "create" ? t("createTitle") : t("editTitle")}
                </h2>
                {mode === "edit" && findingCode ? (
                  <span className="rounded-full bg-foreground/5 px-2 py-0.5 font-mono text-xs font-semibold text-foreground/55">
                    {findingCode}
                  </span>
                ) : null}
              </div>
              <button
                type="button"
                aria-label={t("close")}
                disabled={isSubmitting}
                onClick={onClose}
                className="rounded-full p-1.5 text-foreground/40 transition-colors hover:bg-foreground/5 hover:text-foreground disabled:opacity-50"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <label className="block">
                <span className={labelClass}>{t("severity")}</span>
                <div className="relative">
                  <select
                    ref={firstFieldRef}
                    value={values.severity}
                    disabled={isSubmitting}
                    onChange={(event) =>
                      setValues((prev) => ({
                        ...prev,
                        severity: event.target.value as Severity,
                      }))
                    }
                    className={selectClass}
                  >
                    {SEVERITY_VALUES.map((severity) => (
                      <option key={severity} value={severity}>
                        {l(SEVERITY_LABELS[severity])}
                      </option>
                    ))}
                  </select>
                  <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
                </div>
              </label>

              <label className="block">
                <span className={labelClass}>{t("category")}</span>
                <div className="relative">
                  <select
                    value={values.category}
                    disabled={isSubmitting}
                    onChange={(event) =>
                      setValues((prev) => ({
                        ...prev,
                        category: event.target.value as CategoryKey,
                      }))
                    }
                    className={selectClass}
                  >
                    {SECURITY_CATEGORIES.map((category) => (
                      <option key={category.key} value={category.key}>
                        {l(category.name)}
                      </option>
                    ))}
                  </select>
                  <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
                </div>
              </label>

              <label className="block">
                <span className={labelClass}>{t("title")}</span>
                <input
                  type="text"
                  value={values.title}
                  disabled={isSubmitting}
                  placeholder={t("titlePlaceholder")}
                  onChange={(event) =>
                    setValues((prev) => ({ ...prev, title: event.target.value }))
                  }
                  className={fieldClass}
                />
              </label>

              <label className="block">
                <span className={labelClass}>{t("detail")}</span>
                <textarea
                  value={values.detail}
                  disabled={isSubmitting}
                  rows={4}
                  placeholder={t("detailPlaceholder")}
                  onChange={(event) =>
                    setValues((prev) => ({ ...prev, detail: event.target.value }))
                  }
                  className={`${fieldClass} resize-y`}
                />
              </label>

              {errorMessage ? (
                <p className="rounded-xl border border-red-500/20 bg-red-500/5 px-3 py-2 text-sm text-red-600">
                  {errorMessage}
                </p>
              ) : null}
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={onClose}
                className="rounded-full border border-foreground/10 px-4 py-2 text-sm font-semibold text-foreground/70 transition-colors hover:bg-foreground/5 disabled:opacity-50"
              >
                {t("cancel")}
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => onSubmit(values)}
                className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {isSubmitting
                  ? t("saving")
                  : mode === "create"
                    ? t("create")
                    : t("save")}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
