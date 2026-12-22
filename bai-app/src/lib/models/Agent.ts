import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { AGENT_STATUS } from "@/constants/status";

const agentSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    businessEmail: { type: String, lowercase: true, trim: true, default: "" },
    passwordHash: { type: String, required: true, select: false },
    sessionVersion: { type: Number, default: 0, required: true },
    organizationName: { type: String, required: true, trim: true },
    contactPerson: { type: String, required: true, trim: true },
    country: { type: String, default: "" },
    countryCode: { type: String, default: "" },
    organizationType: { type: String, default: "" },
    website: { type: String, default: "" },
    notifyTasks: { type: Boolean, default: true },
    notifyApprovals: { type: Boolean, default: true },
    notifyPayouts: { type: Boolean, default: true },
    notifyFailures: { type: Boolean, default: true },
    status: {
      type: Number,
      enum: Object.values(AGENT_STATUS),
      default: AGENT_STATUS.PENDING,
      required: true,
    },
    emailVerifiedAt: { type: Date, default: null },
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
