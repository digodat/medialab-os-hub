export const MULTI_CLIENT_DIAGRAM_HEIGHTS = {
  architecture: 560,
  provisioning: 400,
  tokens: 500,
  permissions: 380,
  cost: 500,
  releases: 360,
} as const;

export type MultiClientDiagramKey = keyof typeof MULTI_CLIENT_DIAGRAM_HEIGHTS;
