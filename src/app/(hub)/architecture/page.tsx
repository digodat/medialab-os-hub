import { getTranslations } from "next-intl/server";
import { ArchitectureDiagramDynamic } from "@/components/architecture/architecture-diagram-dynamic";

export async function generateMetadata() {
  const t = await getTranslations("common");
  return { title: t("sectionTitle", { section: t("nav.architecture") }) };
}

export default function ArchitecturePage() {
  return (
    <div className="pt-3 pb-16">
      <ArchitectureDiagramDynamic />
    </div>
  );
}
