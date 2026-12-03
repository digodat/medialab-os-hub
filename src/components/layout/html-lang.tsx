"use client";

import { useLocale } from "next-intl";
import { useEffect } from "react";

// The <html> element renders outside the Suspense boundary that reads the
// locale cookie, so its lang attribute is synced on the client.
export function HtmlLang() {
  const locale = useLocale();
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  return null;
}
