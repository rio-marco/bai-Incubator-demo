import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { ADMIN_ROLES, ADMIN_STATUS } from "@/constants/status";

const adminSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true, select: false },
    name: { type: String, required: true, trim: true },
    role: {
      type: Number,
      enum: Object.values(ADMIN_ROLES),
      default: ADMIN_ROLES.SUB_ADMIN,
      required: true,
    },
    status: {
      type: Number,
      enum: Object.values(ADMIN_STATUS),
      default: ADMIN_STATUS.PENDING,
      required: true,
    },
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
