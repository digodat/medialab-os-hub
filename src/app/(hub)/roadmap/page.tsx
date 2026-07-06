import { connection } from "next/server";

import { RoadmapPageClient } from "@/components/roadmap/roadmap-page-client";
import {
  buildTimeline,
  securityMeetingOffset,
  weekOffsetOf,
} from "@/lib/roadmap/roadmap-data";

export const metadata = {
  title: "Hoja de Ruta — Medialab OS Hub",
};

export default async function RoadmapPage() {
  await connection();

  const timeline = buildTimeline();
  const todayOffset = weekOffsetOf(new Date(), timeline.totalWeeks);
  const meetingOffset = securityMeetingOffset(timeline.totalWeeks);

  return (
    <div className="h-[calc(100dvh-4rem)] pt-2 pb-6">
      <RoadmapPageClient
        timeline={timeline}
        todayOffset={todayOffset}
        meetingOffset={meetingOffset}
      />
    </div>
  );
}
