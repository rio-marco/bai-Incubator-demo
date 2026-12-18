import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

export const AGENT_PROVIDER_STATUSES = [
  "PENDING",
  "APPROVED",
  "REJECTED",
  "SUSPENDED",
] as const;

const agentSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true },
    organizationName: { type: String, required: true, trim: true },
    contactPerson: { type: String, required: true, trim: true },
    country: { type: String, default: "" },
    organizationType: { type: String, default: "" },
    website: { type: String, default: "" },
    status: {
      type: String,
      enum: AGENT_PROVIDER_STATUSES,
      default: "PENDING",
      required: true,
    },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export type AgentDocument = InferSchemaType<typeof agentSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Agent: Model<AgentDocument> =
  (mongoose.models.Agent as Model<AgentDocument>) ||
  mongoose.model<AgentDocument>("Agent", agentSchema);
