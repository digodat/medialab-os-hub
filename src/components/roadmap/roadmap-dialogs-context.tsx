"use client";

import { createContext } from "react";

import type { RoadmapBarItem } from "@/components/roadmap/roadmap-types";

export type RoadmapDialogsContextValue = {
  selected: RoadmapBarItem | null;
  closeTask: () => void;
};

export const RoadmapDialogsContext = createContext<RoadmapDialogsContextValue>({
  selected: null,
  closeTask: () => {},
});
