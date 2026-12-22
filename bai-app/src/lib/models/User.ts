import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { USER_STATUS } from "@/constants/status";

const userSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true, select: false },
    sessionVersion: { type: Number, default: 0, required: true },
    name: { type: String, required: true, trim: true },
    companyName: { type: String, default: "" },
    phone: { type: String, default: "" },
    phoneDialCode: { type: String, default: "" },
    website: { type: String, default: "" },
    country: { type: String, default: "" },
    countryCode: { type: String, default: "" },
    companySize: { type: String, default: "" },
    status: {
      type: Number,
      enum: Object.values(USER_STATUS),
      default: USER_STATUS.PENDING,
      required: true,
    },
    emailVerifiedAt: { type: Date, default: null },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export type UserDocument = InferSchemaType<typeof userSchema> & {
  _id: mongoose.Types.ObjectId;
};
export const User: Model<UserDocument> =
  (mongoose.models.User as Model<UserDocument>) ||
  mongoose.model<UserDocument>("User", userSchema);
