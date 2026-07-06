"use client";

import { createContext } from "react";

import type { RoadmapBarItem } from "@/components/roadmap/roadmap-types";

export type RoadmapDialogsContextValue = {
  selected: RoadmapBarItem | null;
  securityMeetingOpen: boolean;
  closeTask: () => void;
  closeSecurityMeeting: () => void;
};

export const RoadmapDialogsContext = createContext<RoadmapDialogsContextValue>({
  selected: null,
  securityMeetingOpen: false,
  closeTask: () => {},
  closeSecurityMeeting: () => {},
});
