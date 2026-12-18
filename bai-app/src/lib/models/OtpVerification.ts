import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { OTP_TYPE, USER_TYPE } from "@/constants/status";

const otpSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      unique: true,
    },
    code: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    attempts: { type: Number, default: 0, required: true },
    otpType: {
      type: Number,
      enum: Object.values(OTP_TYPE),
      default: OTP_TYPE.REGISTER,
      required: true,
    },
    userType: {
      type: Number,
      enum: Object.values(USER_TYPE),
      default: USER_TYPE.USER,
      required: true,
    },
    lastSentAt: { type: Date, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type OTPVerificationDocument = InferSchemaType<typeof otpSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const OtpVerification: Model<OTPVerificationDocument> =
  (mongoose.models.OtpVerification as Model<OTPVerificationDocument>) ||
  mongoose.model<OTPVerificationDocument>("OtpVerification", otpSchema);
