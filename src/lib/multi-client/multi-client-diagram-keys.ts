export const MULTI_CLIENT_DIAGRAM_HEIGHTS = {
  architecture: 820,
  architectureSimple: 470,
  provisioning: 460,
  tokens: 400,
  delegation: 300,
  accessCheck: 360,
  cost: 760,
  releases: 500,
} as const;

export type MultiClientDiagramKey = keyof typeof MULTI_CLIENT_DIAGRAM_HEIGHTS;
