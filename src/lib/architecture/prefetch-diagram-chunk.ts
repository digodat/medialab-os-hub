// React Flow lives in a separate chunk; route prefetch may not pull it in time.
export function prefetchArchitectureDiagramChunk() {
  void import("@/components/architecture/architecture-diagram");
}
