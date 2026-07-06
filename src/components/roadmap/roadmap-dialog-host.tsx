"use client";

import { useContext } from "react";

import { RoadmapDialogsContext } from "@/components/roadmap/roadmap-dialogs-context";
import { RoadmapSecurityMeetingDialog } from "@/components/roadmap/roadmap-security-meeting-dialog";
import { RoadmapTaskDialog } from "@/components/roadmap/roadmap-task-dialog";

export function RoadmapDialogHost() {
  const {
    selected,
    securityMeetingOpen,
    closeTask,
    closeSecurityMeeting,
  } = useContext(RoadmapDialogsContext);

  if (!selected && !securityMeetingOpen) {
    return null;
  }

  return (
    <>
      <RoadmapTaskDialog bar={selected} onClose={closeTask} />
      <RoadmapSecurityMeetingDialog
        open={securityMeetingOpen}
        onClose={closeSecurityMeeting}
      />
    </>
  );
}
