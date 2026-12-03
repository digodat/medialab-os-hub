"use client";

import { useLocale } from "next-intl";

import { pick, type L10n } from "@/i18n/config";

// Client helper: returns a function that resolves L10n values for the active locale.
export function useL10n() {
  const locale = useLocale();
  return <T,>(value: L10n<T>) => pick(value, locale);
}
