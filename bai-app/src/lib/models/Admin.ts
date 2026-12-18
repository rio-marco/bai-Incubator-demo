import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

export const ADMIN_ROLES = ["SUPER_ADMIN", "SUB_ADMIN"] as const;
export const ADMIN_STATUSES = ["ACTIVE", "SUSPENDED", "INVITED"] as const;

const adminSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    role: {
      type: String,
      enum: ADMIN_ROLES,
      default: "SUB_ADMIN",
      required: true,
    },
    status: {
      type: String,
      enum: ADMIN_STATUSES,
      default: "INVITED",
      required: true,
    },
    // SUB_ADMIN permissions (e.g. "agents.approve", "tokens.manage"); SUPER_ADMIN bypasses checks.
    permissions: { type: [String], default: [] },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export type AdminDocument = InferSchemaType<typeof adminSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Admin: Model<AdminDocument> =
  (mongoose.models.Admin as Model<AdminDocument>) ||
  mongoose.model<AdminDocument>("Admin", adminSchema);
