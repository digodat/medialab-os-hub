import { Suspense } from "react";
import { getTranslations } from "next-intl/server";

import SecurityLoading from "./loading";
import { SecurityContent } from "./security-content";

export async function generateMetadata() {
  const t = await getTranslations("common");
  return { title: t("sectionTitle", { section: t("nav.security") }) };
}

export default function SecurityPage() {
  return (
    <div className="py-16">
      <Suspense fallback={<SecurityLoading />}>
        <SecurityContent />
      </Suspense>
    </div>
  );
}
