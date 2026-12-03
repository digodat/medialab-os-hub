import { cookies, headers } from "next/headers";
import { getRequestConfig } from "next-intl/server";

import { isLocale, LOCALE_COOKIE, negotiateLocale } from "@/i18n/config";
import { MESSAGES } from "@/i18n/messages";

// The locale comes from the switcher cookie; first-time visitors get the
// browser language. There is no locale segment in the URL.
export default getRequestConfig(async () => {
  const fromCookie = (await cookies()).get(LOCALE_COOKIE)?.value;
  const locale = isLocale(fromCookie)
    ? fromCookie
    : negotiateLocale((await headers()).get("accept-language"));

  return { locale, messages: MESSAGES[locale] };
});
