"use client";

import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useOptimistic, useTransition } from "react";
import { createPortal } from "react-dom";

import MathCurveLoader from "@/components/ui/math-curve-loader";
import { LOCALE_LABELS, LOCALES, type Locale } from "@/i18n/config";
import { setLocaleAction } from "@/i18n/actions";

export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const locale = useLocale() as Locale;
  const t = useTranslations("common.languageSwitcher");
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [optimisticLocale, setOptimisticLocale] = useOptimistic(locale);

  const switchLocale = (nextLocale: Locale) => {
    startTransition(async () => {
      setOptimisticLocale(nextLocale);
      await setLocaleAction(nextLocale);
      router.refresh();
    });
  };

  return (
    <>
      <div
        role="group"
        aria-label={t("label")}
        aria-busy={isPending}
        className={`inline-flex items-center gap-0.5 rounded-full border border-foreground/10 bg-white/60 p-0.5 backdrop-blur-sm ${className}`}
      >
        {LOCALES.map((option) => {
          const active = option === optimisticLocale;
          return (
            <button
              key={option}
              type="button"
              lang={option}
              title={LOCALE_LABELS[option].name}
              aria-pressed={active}
              disabled={isPending}
              onClick={() => {
                if (active) return;
                switchLocale(option);
              }}
              className={`rounded-full px-2.5 py-1 text-xs font-bold tracking-wide transition-colors ${
                active ? "bg-brand text-white" : "text-foreground/50 hover:text-foreground"
              }`}
            >
              {LOCALE_LABELS[option].short}
            </button>
          );
        })}
      </div>
      {isPending
        ? createPortal(
            <div
              role="status"
              aria-label={t("loading")}
              className="fixed inset-0 z-[100] flex items-center justify-center bg-[var(--app-background)]/60 backdrop-blur-[2px] animate-in fade-in duration-200"
            >
              <MathCurveLoader size={140} color="var(--brand)" />
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
