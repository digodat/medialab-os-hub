import type { RoadmapStatus } from "@/lib/roadmap/roadmap-data";

export type RoadmapBarItem = {
  id: string;
  title: string;
  status: RoadmapStatus;
  leftPct: number;
  widthPct: number;
  top: number;
  groupName: string;
  rangeLabel: string;
  detail: string[];
  dependencies: string[];
  owner?: string;
};
