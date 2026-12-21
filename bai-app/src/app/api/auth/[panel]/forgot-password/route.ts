import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { sanitizeEmail } from "@/lib/auth";
import { User } from "@/lib/models/User";
import { Agent } from "@/lib/models/Agent";
import { OtpVerification } from "@/lib/models/OtpVerification";
import {
  OTP_TYPE,
  USER_TYPE,
  USER_STATUS,
  AGENT_STATUS,
} from "@/constants/status";
import { generateOtp, getOtpExpiry } from "@/lib/email/otp";
import { sendEmail } from "@/lib/email/mailer";

export const runtime = "nodejs";

const GENERIC_MESSAGE =
  "If an eligible account exists, a password reset code has been sent.";

function hashOtp(otp: string) {
  return createHash("sha256").update(otp).digest("hex");
}

export async function POST(
  req: Request,
  { params }: { params: { panel: string } },
) {
  try {
    const { panel } = params;
    if (panel !== "client" && panel !== "agent") {
      return NextResponse.json({ error: "Invalid panel." }, { status: 400 });
    }

    const body = await req.json();
    const email = sanitizeEmail(String(body.email || ""));
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Enter a valid email address." },
        { status: 400 },
      );
    }

    await connectDB();

    const userType = panel === "client" ? USER_TYPE.USER : USER_TYPE.AGENT;
    let eligible = false;

    if (panel === "client") {
      const user = await User.findOne({ email })
        .select("_id status emailVerifiedAt")
        .lean();
      eligible = Boolean(
        user && user.status === USER_STATUS.ACTIVE && user.emailVerifiedAt,
      );
    } else {
      const agent = await Agent.findOne({ email })
        .select("_id status emailVerifiedAt")
        .lean();
      eligible = Boolean(
        agent && agent.status === AGENT_STATUS.ACTIVE && agent.emailVerifiedAt,
      );
    }

    // Do not reveal whether an email address is registered.
    if (!eligible) {
      return NextResponse.json({ ok: true, message: GENERIC_MESSAGE });
    }

    const existing = await OtpVerification.findOne({ email });
    if (existing && Date.now() - existing.lastSentAt.getTime() < 60_000) {
      return NextResponse.json({ ok: true, message: GENERIC_MESSAGE });
    }

    const otp = generateOtp();
    await OtpVerification.findOneAndUpdate(
      { email },
      {
        email,
        code: hashOtp(otp),
        expiresAt: getOtpExpiry(),
        attempts: 0,
        otpType: OTP_TYPE.FORGOT_PASSWORD,
        userType,
        lastSentAt: new Date(),
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );

    try {
      await sendEmail({
        to: email,
        subject: "BAI Incubator password reset code",
        text: `Your password reset code is ${otp}. It expires in 5 minutes. If you did not request this, ignore this email.`,
        html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto"><h2>Password reset</h2><p>Use this one-time code to reset your BAI Incubator password:</p><p style="font-size:32px;font-weight:700;letter-spacing:8px">${otp}</p><p>This code expires in 5 minutes. If you did not request this, ignore this email.</p></div>`,
      });
    } catch (error) {
      await OtpVerification.deleteOne({
        email,
        otpType: OTP_TYPE.FORGOT_PASSWORD,
      });
      throw error;
    }

    return NextResponse.json({ ok: true, message: GENERIC_MESSAGE });
  } catch (error) {
    console.error("Forgot password request failed:", error);
    return NextResponse.json(
      { error: "Unable to process your request right now. Please try again." },
      { status: 500 },
    );
  }
}
