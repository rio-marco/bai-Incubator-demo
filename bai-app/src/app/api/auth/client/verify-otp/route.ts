import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { sanitizeEmail } from "@/lib/auth";
import { User } from "@/lib/models/User";
import { Agent } from "@/lib/models/Agent";
import { OtpVerification } from "@/lib/models/OtpVerification";
import {
  USER_STATUS,
  AGENT_STATUS,
  OTP_TYPE,
  USER_TYPE,
} from "@/constants/status";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = sanitizeEmail(String(body.email || ""));
    const otp = String(body.otp || "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^\d{6}$/.test(otp)) {
      return NextResponse.json(
        { error: "Enter a valid email and 6-digit verification code." },
        { status: 400 },
      );
    }

    await connectDB();
    const record = await OtpVerification.findOne({ email });
    if (!record) {
      return NextResponse.json(
        { error: "Verification code is invalid or expired. Register again." },
        { status: 400 },
      );
    }

    if (record.expiresAt.getTime() <= Date.now()) {
      await OtpVerification.deleteOne({ _id: record._id });
      return NextResponse.json(
        { error: "Verification code has expired. Register again." },
        { status: 400 },
      );
    }

    if (record.attempts >= 5) {
      await OtpVerification.deleteOne({ _id: record._id });
      return NextResponse.json(
        { error: "Too many incorrect attempts. Register again." },
        { status: 429 },
      );
    }

    if (otp !== record.code) {
      record.attempts += 1;

      await record.save();

      return NextResponse.json(
        { error: "Incorrect verification code." },
        { status: 400 },
      );
    }

    if (record.userType === USER_TYPE.USER) {
      const user = await User.findOne({ email });
      if (!user) {
        await OtpVerification.deleteOne({ _id: record._id });

        return NextResponse.json(
          { error: "Account not found. Please register again." },
          { status: 404 },
        );
      }

      user.status = USER_STATUS.ACTIVE;
      user.emailVerifiedAt = new Date();
      await user.save();
    } else if (record.userType === USER_TYPE.AGENT) {
      const agent = await Agent.findOne({ email });
      if (!agent) {
        await OtpVerification.deleteOne({ _id: record._id });

        return NextResponse.json(
          { error: "Account not found. Please register again." },
          { status: 404 },
        );
      }

      agent.status = AGENT_STATUS.ACTIVE;
      agent.emailVerifiedAt = new Date();
      await agent.save();
    }

    await OtpVerification.deleteOne({ _id: record._id });

    return NextResponse.json({
      ok: true,
      message: "Email verified successfully. You can now sign in.",
    });
  } catch (error) {
    console.error("OTP verification error:", error);
    return NextResponse.json(
      { error: "Unable to verify your email right now." },
      { status: 500 },
    );
  }
}
