import { connection } from "next/server";
import { getLocale, getTranslations } from "next-intl/server";

import { RoadmapPageClient } from "@/components/roadmap/roadmap-page-client";
import {
  buildTimeline,
  weekOffsetOf,
} from "@/lib/roadmap/roadmap-data";

export async function generateMetadata() {
  const t = await getTranslations("common");
  return { title: t("sectionTitle", { section: t("nav.roadmap") }) };
}

export default async function RoadmapPage() {
  await connection();

  const locale = await getLocale();
  const timeline = buildTimeline(locale);
  const todayOffset = weekOffsetOf(new Date(), timeline.totalWeeks);

  return (
    <div className="h-[calc(100dvh-4rem)] pt-2 pb-6">
      <RoadmapPageClient
        timeline={timeline}
        todayOffset={todayOffset}
      />
    </div>
  );
}
