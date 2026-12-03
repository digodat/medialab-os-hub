import { getLocale } from "next-intl/server";

import { pick, type L10n } from "@/i18n/config";

// Server helper: returns a function that resolves L10n values for the active locale.
export async function getL10n() {
  const locale = await getLocale();
  return <T,>(value: L10n<T>) => pick(value, locale);
}
