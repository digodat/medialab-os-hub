"use client";

import { useContext } from "react";

import { RoadmapDialogsContext } from "@/components/roadmap/roadmap-dialogs-context";
import { RoadmapTaskDialog } from "@/components/roadmap/roadmap-task-dialog";

export function RoadmapDialogHost() {
  const { selected, closeTask } = useContext(RoadmapDialogsContext);

  if (!selected) {
    return null;
  }

  return <RoadmapTaskDialog bar={selected} onClose={closeTask} />;
}
