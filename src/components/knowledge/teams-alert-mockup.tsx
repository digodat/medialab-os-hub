import { ExclamationCircleIcon } from "@heroicons/react/24/solid";
import { getTranslations } from "next-intl/server";

// Static visual mockup of how an inactivity alert would look as a Teams
// "important" chat message. Not connected to any data source.
// Labels resolve from knowledge.mockup.facts.<key>; a null value means the
// value is localized too (knowledge.mockup.detectionValue).
const FACTS = [
  { key: "campaign", value: "CL_BlackFriday_Search_Conversiones" },
  { key: "platform", value: "Google Ads" },
  { key: "market", value: "Chile" },
  { key: "detection", value: null },
] as const;

export async function TeamsAlertMockup() {
  const t = await getTranslations("knowledge.mockup");

  return (
    <div className="rounded-xl border border-foreground/10 bg-white p-5 shadow-sm">
      {/* Chat message row */}
      <div className="flex gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#6264A7] text-sm font-semibold text-white">
          M
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <p className="text-sm font-semibold text-foreground">Media Ledger</p>
            <span className="text-xs text-foreground/40">10:42</span>
          </div>

          {/* Important message bubble (Teams style) */}
          <div className="mt-1.5 rounded-sm border border-[#efd9de] border-l-[3px] border-l-[#c4314b] bg-[#fbf5f6] p-3.5">
            <div className="flex items-center gap-1.5 text-[#c4314b]">
              <ExclamationCircleIcon className="h-4 w-4" />
              <span className="text-xs font-semibold uppercase tracking-wide">
                {t("teams.important")}
              </span>
            </div>

            <h4 className="mt-2 text-base font-semibold tracking-tight text-foreground">
              {t("teams.title")}
            </h4>

            <p className="mt-1.5 text-sm leading-relaxed text-foreground/70">
              {t("teams.body")}
            </p>

            {/* Facts */}
            <dl className="mt-3 divide-y divide-foreground/5 rounded-md border border-foreground/10 bg-white px-3.5">
              {FACTS.map((fact) => (
                <div
                  key={fact.key}
                  className="flex items-start justify-between gap-4 py-2"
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

            {/* Actions */}
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-md bg-[#6264A7] px-3.5 py-1.5 text-sm font-semibold text-white">
                {t("teams.viewInLedger")}
              </span>
              <span className="rounded-md border border-foreground/15 bg-white px-3.5 py-1.5 text-sm font-semibold text-foreground/70">
                {t("teams.openInGoogleAds")}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
