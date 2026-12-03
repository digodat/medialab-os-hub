import { BookOpenIcon } from "@heroicons/react/24/outline";
import { getTranslations } from "next-intl/server";

export async function LedgerDefinition() {
  const t = await getTranslations("home.ledger");
  return (
    <aside className="rounded-2xl border border-foreground/10 bg-white/40 p-6 shadow-sm backdrop-blur-sm">
      <div className="flex items-center gap-2.5">
        <BookOpenIcon className="h-5 w-5 text-brand" />
        <p className="font-heading text-xl font-semibold tracking-tight text-foreground">
          {t("title")}
        </p>
      </div>
      <p className="mt-1 text-sm italic text-foreground/50">{t("term")}</p>
      <p className="mt-4 text-sm leading-relaxed text-foreground/65">
        {t("body1")}
      </p>
      <p className="mt-3 text-sm leading-relaxed text-foreground/65">
        {t("body2")}
      </p>
    </aside>
  );
}
