import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

export const DEVELOPER_ROLES = ["OWNER", "MEMBER"] as const;
export const DEVELOPER_STATUSES = ["ACTIVE", "INVITED", "SUSPENDED"] as const;

const developerSchema = new Schema(
  {
    agentId: {
      type: Schema.Types.ObjectId,
      ref: "Agent",
      required: true,
      index: true,
    },
    email: { type: String, required: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    role: {
      type: String,
      enum: DEVELOPER_ROLES,
      default: "MEMBER",
      required: true,
    },
    status: {
      type: String,
      enum: DEVELOPER_STATUSES,
      default: "INVITED",
      required: true,
    },
    // Optional fine-grained permissions (e.g. "agents.edit", "submissions.read").
    permissions: { type: [String], default: [] },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true },
);

developerSchema.index({ agentId: 1, email: 1 }, { unique: true });

export type DeveloperDocument = InferSchemaType<typeof developerSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Developer: Model<DeveloperDocument> =
  (mongoose.models.Developer as Model<DeveloperDocument>) ||
  mongoose.model<DeveloperDocument>("Developer", developerSchema);
