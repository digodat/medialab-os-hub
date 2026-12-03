import { ArrowDownIcon, ArrowRightIcon } from "@heroicons/react/24/outline";
import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { ArchitectureDiagramDynamic } from "@/components/architecture/architecture-diagram-dynamic";
import { FlowDiagramDynamic } from "@/components/multi-client/flow-diagram-dynamic";

export async function generateMetadata() {
  const t = await getTranslations("common");
  return { title: t("sectionTitle", { section: t("nav.architecture") }) };
}

// Current (Falabella) architecture first, then the tentative multi-client
// architecture reused from the Multi-client design section.
export default async function ArchitecturePage() {
  const t = await getTranslations("architecture");

  return (
    <div className="space-y-12 pt-6 pb-16">
      <div className="space-y-4">
        <div className="space-y-1.5">
          <span className="inline-flex rounded-full bg-foreground/5 px-3 py-1 text-xs font-bold uppercase tracking-wide text-foreground/60">
            {t("falabella.badge")}
          </span>
          <p className="max-w-3xl text-sm leading-relaxed text-foreground/55">{t("falabella.body")}</p>
        </div>
        <ArchitectureDiagramDynamic />
      </div>

      <div className="flex flex-col items-center gap-2 text-brand">
        <ArrowDownIcon className="h-6 w-6" aria-hidden="true" />
        <span className="rounded-full bg-brand-subtle px-3.5 py-1 text-xs font-bold uppercase tracking-wide">
          {t("tentative.label")}
        </span>
      </div>

      <div className="space-y-4">
        <div className="space-y-1.5">
          <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
            {t("tentative.title")}
          </h2>
          <p className="max-w-3xl text-sm leading-relaxed text-foreground/55">{t("tentative.body")}</p>
        </div>
        <FlowDiagramDynamic diagramKey="architecture" />
        <Link
          href="/multi-client#arquitectura"
          className="group inline-flex items-center gap-1.5 text-sm font-semibold text-brand"
        >
          {t("tentative.link")}
          <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}
