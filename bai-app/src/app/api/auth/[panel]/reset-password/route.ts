import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { hashPassword, sanitizeEmail } from "@/lib/auth";
import { User } from "@/lib/models/User";
import { Agent } from "@/lib/models/Agent";
import { OtpVerification } from "@/lib/models/OtpVerification";
import {
  OTP_TYPE,
  USER_TYPE,
  USER_STATUS,
  AGENT_STATUS,
} from "@/constants/status";

export const runtime = "nodejs";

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
    const otp = String(body.otp || "").trim();
    const password = String(body.password || "");
    const confirmPassword = String(body.confirmPassword || "");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^\d{6}$/.test(otp)) {
      return NextResponse.json(
        { error: "Enter a valid email and 6-digit code." },
        { status: 400 },
      );
    }

    if (password.length < 6 || password.length > 12) {
      return NextResponse.json(
        { error: "Password must be between 6 and 12 characters." },
        { status: 400 },
      );
    }

    if (password !== confirmPassword) {
      return NextResponse.json(
        { error: "Passwords do not match." },
        { status: 400 },
      );
    }

    await connectDB();

    const expectedUserType =
      panel === "client" ? USER_TYPE.USER : USER_TYPE.AGENT;

    const record = await OtpVerification.findOne({
      email,
      otpType: OTP_TYPE.FORGOT_PASSWORD,
      userType: expectedUserType,
    }).select("_id code expiresAt attempts");

    if (!record || record.expiresAt.getTime() <= Date.now()) {
      if (record) {
        await OtpVerification.deleteOne({ _id: record._id });
      }

      return NextResponse.json(
        { error: "Code is invalid or expired. Request a new code." },
        { status: 400 },
      );
    }

    if (record.attempts >= 5) {
      await OtpVerification.deleteOne({
        _id: record._id,
        attempts: { $gte: 5 },
      });

      return NextResponse.json(
        { error: "Too many incorrect attempts. Request a new code." },
        { status: 429 },
      );
    }

    const submittedHash = hashOtp(otp);

    if (submittedHash !== record.code) {
      const attemptUpdate = await OtpVerification.findOneAndUpdate(
        {
          _id: record._id,
          attempts: { $lt: 5 },
          expiresAt: { $gt: new Date() },
        },
        { $inc: { attempts: 1 } },
        { new: true },
      ).select("_id attempts");

      if (!attemptUpdate || attemptUpdate.attempts >= 5) {
        return NextResponse.json(
          { error: "Too many incorrect attempts. Request a new code." },
          { status: 429 },
        );
      }

      return NextResponse.json(
        { error: "Incorrect verification code." },
        { status: 400 },
      );
    }

    // Atomically consume the OTP. Only one concurrent request can succeed.
    const consumedOtp = await OtpVerification.findOneAndDelete({
      _id: record._id,
      email,
      code: submittedHash,
      otpType: OTP_TYPE.FORGOT_PASSWORD,
      userType: expectedUserType,
      attempts: { $lt: 5 },
      expiresAt: { $gt: new Date() },
    });

    if (!consumedOtp) {
      return NextResponse.json(
        {
          error:
            "Code is invalid, expired, or already used. Request a new code.",
        },
        { status: 400 },
      );
    }

    const passwordHash = await hashPassword(password);
    let updated = false;

    if (panel === "client") {
      const user = await User.findOneAndUpdate(
        {
          email,
          status: USER_STATUS.ACTIVE,
          emailVerifiedAt: { $ne: null },
        },
        {
          $set: { passwordHash },
          $inc: { sessionVersion: 1 },
        },
        { new: true },
      );

      updated = Boolean(user);
    } else {
      const agent = await Agent.findOneAndUpdate(
        {
          email,
          status: AGENT_STATUS.ACTIVE,
          emailVerifiedAt: { $ne: null },
        },
        {
          $set: { passwordHash },
          $inc: { sessionVersion: 1 },
        },
        { new: true },
      );

      updated = Boolean(agent);
    }

    if (!updated) {
      return NextResponse.json(
        { error: "Account could not be verified. Request a new code." },
        { status: 400 },
      );
    }

    return NextResponse.json({
      ok: true,
      message:
        "Password reset successfully. Please sign in with your new password.",
      redirectTo: `/${panel}/login?passwordReset=1`,
    });
  } catch (error) {
    console.error("Password reset failed:", error);

    return NextResponse.json(
      { error: "Unable to reset your password right now. Please try again." },
      { status: 500 },
    );
  }
}
