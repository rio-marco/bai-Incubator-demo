import mongoose, { Schema, type Model } from "mongoose";

export interface OtpVerificationDocument {
  email: string;
  code: string;
  expiresAt: Date;
  attempts: number;
  lastSentAt: Date;
  createdAt: Date;
}

const otpSchema = new Schema<OtpVerificationDocument>(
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
    lastSentAt: { type: Date, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const OtpVerification: Model<OtpVerificationDocument> =
  (mongoose.models.OtpVerification as Model<OtpVerificationDocument>) ||
  mongoose.model<OtpVerificationDocument>("OtpVerification", otpSchema);
