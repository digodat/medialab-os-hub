"use client";

import dynamic from "next/dynamic";

import { ScrollLock } from "@/components/landing/scroll-lock";
import MathCurveLoader from "@/components/ui/math-curve-loader";
import type { Timeline } from "@/lib/roadmap/roadmap-data";

const RoadmapGantt = dynamic(
  () =>
    import("@/components/roadmap/roadmap-gantt").then((mod) => mod.RoadmapGantt),
  {
    loading: () => (
      <div className="flex min-h-0 flex-1 items-center justify-center">
        <MathCurveLoader curve="Rose Four" size={140} color="var(--brand)" />
      </div>
    ),
  },
);

type RoadmapPageClientProps = {
  timeline: Timeline;
  todayOffset: number | null;
  meetingOffset: number | null;
};

export function RoadmapPageClient({
  timeline,
  todayOffset,
  meetingOffset,
}: RoadmapPageClientProps) {
  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      <ScrollLock />
      <RoadmapGantt
        timeline={timeline}
        todayOffset={todayOffset}
        meetingOffset={meetingOffset}
      />
    </div>
  );
}
