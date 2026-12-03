import { Suspense } from "react";
import type { Metadata } from "next";
import { Quicksand } from "next/font/google";
import localFont from "next/font/local";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";

import { HtmlLang } from "@/components/layout/html-lang";
import "./globals.css";

const quicksand = Quicksand({
  variable: "--font-quicksand",
  subsets: ["latin"],
});

const helveticaNowMonks = localFont({
  src: "./fonts/HelveticaNowforMonks-ExtXBd.woff2",
  variable: "--font-helvetica-monks",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("common.metadata");
  return { title: t("title"), description: t("description") };
}

// Reads the locale cookie, so it renders at request time inside the Suspense
// boundary of the root layout (required by cacheComponents).
async function LocalizedBody({ children }: { children: React.ReactNode }) {
  const t = await getTranslations("common.narrowScreen");

  return (
    <body className="min-h-full antialiased">
      <NextIntlClientProvider>
        <HtmlLang />
        {children}

        {/* Screen too narrow overlay — shown below 1100px wide */}
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4 bg-background px-8 text-center min-[1100px]:hidden">
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="1" y="7" width="38" height="26" rx="4" stroke="currentColor" strokeWidth="2" className="text-muted-foreground" />
            <path d="M8 33v3M32 33v3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-muted-foreground" />
            <path d="M15 20h10M20 15v10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-muted-foreground" strokeDasharray="3 2" />
          </svg>
          <div>
            <p className="text-sm font-semibold text-foreground">{t("title")}</p>
            <p className="text-xs text-muted-foreground mt-1 max-w-xs leading-relaxed">{t("body")}</p>
          </div>
        </div>
      </NextIntlClientProvider>
    </body>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`${quicksand.variable} ${helveticaNowMonks.variable} h-full`}
    >
      <Suspense fallback={null}>
        <LocalizedBody>{children}</LocalizedBody>
      </Suspense>
    </html>
  );
}
