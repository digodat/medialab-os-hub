import { ArrowRightIcon } from "@heroicons/react/24/outline";
import { getTranslations } from "next-intl/server";

// Static visual mockup of how an inactivity alert would look as an email.
// Not connected to any data source.
// Labels resolve from knowledge.mockup.facts.<key>; a null value means the
// value is localized too (knowledge.mockup.detectionValue).
const FACTS = [
  { key: "campaign", value: "CL_BlackFriday_Search_Conversiones" },
  { key: "platform", value: "Google Ads" },
  { key: "market", value: "Chile" },
  { key: "detection", value: null },
] as const;

export async function EmailAlertMockup() {
  const t = await getTranslations("knowledge.mockup");

  return (
    <div className="overflow-hidden rounded-xl border border-foreground/10 bg-white shadow-sm">
      {/* Window chrome to read as an email client */}
      <div className="flex items-center gap-1.5 border-b border-foreground/10 bg-foreground/[0.03] px-4 py-2.5">
        <span className="h-3 w-3 rounded-full bg-red-400" />
        <span className="h-3 w-3 rounded-full bg-amber-400" />
        <span className="h-3 w-3 rounded-full bg-emerald-400" />
        <span className="ml-3 text-xs text-foreground/40">{t("email.inbox")}</span>
      </div>

      <div className="p-5">
        {/* Sender row */}
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-semibold text-white">
            M
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold leading-tight text-foreground">
              Media Ledger
              <span className="ml-1.5 font-normal text-foreground/40">
                alertas@medialab-os.cl
              </span>
            </p>
            <p className="truncate text-xs leading-tight text-foreground/45">
              {t("email.to", { email: "equipo-medios@falabella.com" })}
            </p>
          </div>
          <span className="ml-auto shrink-0 text-xs text-foreground/40">
            10:42
          </span>
        </div>

        {/* Subject */}
        <h4 className="mt-4 text-base font-semibold tracking-tight text-foreground">
          {t("email.subject")}
        </h4>

        {/* Body */}
        <div className="mt-3 space-y-3 text-sm leading-relaxed text-foreground/70">
          <p>{t("email.greeting")}</p>
          <p>{t("email.body")}</p>
        </div>

        {/* Details */}
        <dl className="mt-4 overflow-hidden rounded-lg border border-foreground/10">
          {FACTS.map((fact, index) => (
            <div
              key={fact.key}
              className={`flex items-start justify-between gap-4 px-4 py-2.5 ${
                index % 2 === 0 ? "bg-foreground/[0.02]" : ""
              }`}
            >
              <dt className="shrink-0 text-xs font-medium uppercase tracking-wide text-foreground/40">
                {t(`facts.${fact.key}`)}
              </dt>
              <dd className="text-right text-sm font-medium text-foreground/80">
                {fact.value ?? t("detectionValue")}
              </dd>
            </div>
          ))}
        </dl>

        {/* CTA */}
        <div className="mt-5">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white">
            {t("email.cta")}
            <ArrowRightIcon className="h-4 w-4" />
          </span>
        </div>

        {/* Footer */}
        <p className="mt-5 border-t border-foreground/10 pt-4 text-xs leading-relaxed text-foreground/40">
          {t("email.footer")}
        </p>
      </div>
    </div>
  );
}
