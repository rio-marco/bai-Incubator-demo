import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { sendEmail } from "@/lib/email/mailer";

const OTP_TTL_MS = 5 * 60 * 1000;

export function generateOtp() {
  const otp =
    process.env.NODE_ENV !== "production" ? 123456 : randomInt(0, 1_000_000);
  return otp.toString().padStart(6, "0");
}

export function getOtpExpiry() {
  return new Date(Date.now() + OTP_TTL_MS);
}

export async function sendOtpEmail(email: string, otp: string) {
  await sendEmail({
    to: email,
    subject: "Verify your BAI Incubator email",
    text: `Your BAI Incubator verification code is ${otp}. It expires in 5 minutes.`,
    html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto"><h2>Verify your email</h2><p>Use this one-time password to verify your BAI Incubator account:</p><p style="font-size:32px;font-weight:700;letter-spacing:8px">${otp}</p><p>This code expires in 5 minutes. If you did not request this, you can ignore this email.</p></div>`,
  });
}
