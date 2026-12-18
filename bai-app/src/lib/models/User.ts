import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

export const USER_STATUSES = ["PENDING", "ACTIVE", "SUSPENDED"] as const;

const userSchema = new Schema(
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
    companyName: { type: String, default: "" },
    country: { type: String, default: "" },
    companySize: { type: String, default: "" },
    status: {
      type: String,
      enum: USER_STATUSES,
      default: "PENDING",
      required: true,
    },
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
