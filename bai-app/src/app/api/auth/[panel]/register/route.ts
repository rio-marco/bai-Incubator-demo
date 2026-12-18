import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { hashPassword, sanitizeEmail } from "@/lib/auth";
import { User } from "@/lib/models/User";
import { Agent } from "@/lib/models/Agent";
import { OtpVerification } from "@/lib/models/OtpVerification";
import { generateOtp, getOtpExpiry, sendOtpEmail } from "@/lib/email/otp";

export const runtime = "nodejs";

export async function POST(
  req: Request,
  { params }: { params: { panel: string } },
) {
  try {
    const { panel } = params;
    if (panel !== "client" && panel !== "agent") {
      return NextResponse.json({ error: "Invalid panel" }, { status: 400 });
    }
    const body = await req.json();
    const email = sanitizeEmail(String(body.email || ""));
    const password = String(body.password || "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password) {
      return NextResponse.json(
        { error: "A valid email and password are required." },
        { status: 400 },
      );
    }
    if (password.length < 8 || password.length > 128) {
      return NextResponse.json(
        { error: "Password must be between 8 and 128 characters." },
        { status: 400 },
      );
    }

    await connectDB();
    if (panel === "agent") {
      const organizationName = String(body.organizationName || "").trim();
      const contactPerson = String(body.contactPerson || "").trim();
      if (!organizationName || !contactPerson) {
        return NextResponse.json(
          { error: "Organization name and contact person are required." },
          { status: 400 },
        );
      }
      if (await Agent.exists({ email })) {
        return NextResponse.json(
          { error: "An account with this email already exists." },
          { status: 409 },
        );
      }
      const agent = await Agent.create({
        email,
        passwordHash: await hashPassword(password),
        organizationName,
        contactPerson,
        country: String(body.country || "").trim(),
        organizationType: String(body.organizationType || "").trim(),
        website: String(body.website || "").trim(),
      });
      return NextResponse.json(
        {
          ok: true,
          panel,
          message:
            "Agent application submitted. Your account will be available after approval.",
          account: {
            id: String(agent._id),
            email: agent.email,
            status: agent.status,
          },
        },
        { status: 201 },
      );
    }

    const name = String(body.name || "").trim();
    if (!name)
      return NextResponse.json(
        { error: "Primary contact name is required." },
        { status: 400 },
      );
    if (await User.exists({ email })) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 },
      );
    }

    const user = await User.create({
      email,
      passwordHash: await hashPassword(password),
      name,
      companyName: String(body.companyName || "").trim(),
      country: String(body.country || "").trim(),
      companySize: String(body.companySize || "").trim(),
    });

    const otp = generateOtp();
    try {
      await OtpVerification.findOneAndUpdate(
        { email },
        {
          email,
          code: otp,
          expiresAt: getOtpExpiry(),
          attempts: 0,
          lastSentAt: new Date(),
        },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      );
      await sendOtpEmail(email, otp);
    } catch (mailError) {
      await Promise.all([
        User.deleteOne({ _id: user._id }),
        OtpVerification.deleteOne({ email }),
      ]);
      throw mailError;
    }

    return NextResponse.json(
      {
        ok: true,
        panel,
        message: "Verification code sent to your email address.",
        account: { id: String(user._id), email: user.email },
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("Registration error:", err);
    const message = err instanceof Error ? err.message : "Registration failed.";
    const status =
      (err as { code?: number })?.code === 11000
        ? 409
        : message.includes("not configured") || message.includes("must contain")
          ? 503
          : 500;
    return NextResponse.json(
      {
        error:
          status === 503
            ? "Email verification is not configured. Please contact support."
            : status === 409
              ? "An account with this email already exists."
              : "Registration failed. Please try again.",
      },
      { status },
    );
  }
}
