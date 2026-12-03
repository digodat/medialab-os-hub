"use client";

import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { LOCALE_LABELS, LOCALES } from "@/i18n/config";
import { setLocaleAction } from "@/i18n/actions";

export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const locale = useLocale();
  const t = useTranslations("common.languageSwitcher");
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <div
      role="group"
      aria-label={t("label")}
      className={`inline-flex items-center gap-0.5 rounded-full border border-foreground/10 bg-white/60 p-0.5 backdrop-blur-sm ${isPending ? "opacity-60" : ""} ${className}`}
    >
      {LOCALES.map((option) => {
        const active = option === locale;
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
              startTransition(async () => {
                await setLocaleAction(option);
                router.refresh();
              });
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
  );
}
