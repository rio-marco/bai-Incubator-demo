export const AI_AGENT_REVIEW_STATUS = {
  PENDING: "Pending",
  APPROVED: "Approved",
  REJECTED: "Rejected",
} as const;

export type AIAgentReviewStatus =
  (typeof AI_AGENT_REVIEW_STATUS)[keyof typeof AI_AGENT_REVIEW_STATUS];

export const AI_AGENT_INTEGRATION_TYPE = {
  MCP: "MCP connector",
  CUSTOM_API: "Custom API",
} as const;

export type AIAgentIntegrationType =
  (typeof AI_AGENT_INTEGRATION_TYPE)[keyof typeof AI_AGENT_INTEGRATION_TYPE];

export const AI_AGENT_REQUEST_FORMATS = ["JSON", "Multipart", "GraphQL"] as const;
export type AIAgentRequestFormat = (typeof AI_AGENT_REQUEST_FORMATS)[number];
