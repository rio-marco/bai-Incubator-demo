import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import {
  AI_AGENT_INTEGRATION_TYPE,
  AI_AGENT_REQUEST_FORMATS,
  AI_AGENT_REVIEW_STATUS,
} from "@/lib/ai-agent-shared";

export { AI_AGENT_INTEGRATION_TYPE, AI_AGENT_REQUEST_FORMATS, AI_AGENT_REVIEW_STATUS };
export type { AIAgentIntegrationType, AIAgentRequestFormat, AIAgentReviewStatus } from "@/lib/ai-agent-shared";

const mcpSchema = new Schema(
  {
    authentication: { type: String, trim: true, maxlength: 120, default: "" },
    protocolVersion: { type: String, trim: true, maxlength: 120, default: "" },
    tools: { type: [String], default: [] },
  },
  { _id: false },
);

const customApiSchema = new Schema(
  {
    requestFormat: {
      type: String,
      enum: [...AI_AGENT_REQUEST_FORMATS],
      trim: true,
    },
    responseFormat: { type: String, trim: true, maxlength: 120 },
    apiKeyEncrypted: { type: String, select: false },
    apiKeyConfigured: { type: Boolean, default: false },
    healthCheckEndpoint: { type: String, trim: true, maxlength: 2048 },
    webhookEndpoint: { type: String, trim: true, maxlength: 2048 },
  },
  { _id: false },
);

const modelConfigSchema = new Schema(
  {
    contextWindow: { type: Number, min: 0, max: 10_000_000, default: null },
    maxInputTokens: { type: Number, min: 0, max: 10_000_000, default: null },
    maxOutputTokens: { type: Number, min: 0, max: 10_000_000, default: null },
    rateLimitPerMinute: { type: Number, min: 0, max: 1_000_000, default: null },
  },
  { _id: false },
);

const pricingSchema = new Schema(
  {
    pricePerTask: { type: Number, required: true, min: 0.01, max: 1_000_000 },
    estimatedTokens: { type: Number, min: 0, max: 100_000_000, default: null },
    avgRuntimeMin: { type: Number, min: 0, max: 100000, default: null },
  },
  { _id: false },
);

const securitySchema = new Schema(
  {
    dataHandling: { type: String, trim: true, maxlength: 500, default: "" },
    dataRetention: { type: String, trim: true, maxlength: 200, default: "" },
    credentialManagement: { type: String, trim: true, maxlength: 300, default: "" },
    accessPermissions: { type: String, trim: true, maxlength: 300, default: "" },
    networkRequirements: { type: String, trim: true, maxlength: 300, default: "" },
    supportedEnvironments: {
      general: { type: Boolean, default: false },
      private: { type: Boolean, default: false },
    },
  },
  { _id: false },
);

const providerModelSchema = new Schema(
  {
    provider: { type: String, required: true, trim: true, maxlength: 120 },
    model: { type: String, required: true, trim: true, maxlength: 200 },
  },
  { _id: false },
);

const aiAgentSchema = new Schema(
  {
    ownerAgentId: {
      type: Schema.Types.ObjectId,
      ref: "Agent",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    description: { type: String, required: true, trim: true, minlength: 10, maxlength: 5000 },
    category: { type: String, required: true, trim: true, maxlength: 120 },
    provider: { type: String, required: true, trim: true, maxlength: 120 },
    model: { type: String, required: true, trim: true, maxlength: 200 },
    providerModels: { type: [providerModelSchema], default: [] },
    language: { type: String, required: true, trim: true, maxlength: 80, default: "English" },
    integrationType: {
      type: String,
      required: true,
      enum: Object.values(AI_AGENT_INTEGRATION_TYPE),
    },
    endpoint: { type: String, required: true, trim: true, maxlength: 2048 },
    mcp: { type: mcpSchema, default: undefined },
    customApi: { type: customApiSchema, default: undefined },
    capabilities: { type: [String], default: [] },
    modelConfig: { type: modelConfigSchema, default: () => ({}) },
    pricing: { type: pricingSchema, required: true },
    security: { type: securitySchema, default: () => ({}) },
    reviewStatus: {
      type: String,
      enum: Object.values(AI_AGENT_REVIEW_STATUS),
      default: AI_AGENT_REVIEW_STATUS.PENDING,
      required: true,
      index: true,
    },
    reviewerComments: { type: String, trim: true, maxlength: 5000, default: "" },
    reviewedAt: { type: Date, default: null },
    reviewedByAdminId: { type: Schema.Types.ObjectId, ref: "Admin", default: null },
  },
  { timestamps: true, strict: "throw" },
);

aiAgentSchema.index({ ownerAgentId: 1, createdAt: -1 });
aiAgentSchema.index({ reviewStatus: 1, createdAt: -1 });

export type AIAgentDocument = InferSchemaType<typeof aiAgentSchema> & {
  _id: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

export const AIAgent: Model<AIAgentDocument> =
  (mongoose.models.AIAgent as Model<AIAgentDocument>) ||
  mongoose.model<AIAgentDocument>("AIAgent", aiAgentSchema);
