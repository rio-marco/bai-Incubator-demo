import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { verifyPassword, sanitizeEmail } from "@/lib/auth";
import { User } from "@/lib/models/User";
import { Agent } from "@/lib/models/Agent";
import { USER_STATUS, AGENT_STATUS } from "@/constants/status";
import { setSessionCookie } from "@/lib/session";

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
    if (!email || !password)
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 },
      );

    await connectDB();
    if (panel === "client") {
      const user = await User.findOne({ email }).select("+passwordHash");
      if (!user || !(await verifyPassword(password, user.passwordHash))) {
        return NextResponse.json(
          { error: "Invalid email or password." },
          { status: 401 },
        );
      }
      if (user.status !== USER_STATUS.ACTIVE || !user.emailVerifiedAt) {
        return NextResponse.json(
          { error: "Please verify your email before signing in." },
          { status: 403 },
        );
      }
      user.lastLoginAt = new Date();
      await user.save();
      const response = NextResponse.json({
        ok: true,
        panel,
        redirectTo: "/client/dashboard",
        account: {
          id: String(user._id),
          email: user.email,
          name: user.name,
          status: user.status,
        },
      });
      await setSessionCookie(
        response,
        String(user._id),
        "client",
        Number(user.sessionVersion ?? 0),
      );
      return response;
    }

    const agent = await Agent.findOne({ email }).select("+passwordHash");
    if (!agent || !(await verifyPassword(password, agent.passwordHash))) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 },
      );
    }
    if (agent.status !== AGENT_STATUS.ACTIVE || !agent.emailVerifiedAt) {
      return NextResponse.json(
        { error: "Your agent account is not active or email is not verified." },
        { status: 403 },
      );
    }
    agent.lastLoginAt = new Date();
    await agent.save();
    const response = NextResponse.json({
      ok: true,
      panel,
      redirectTo: "/agent/dashboard",
      account: {
        id: String(agent._id),
        email: agent.email,
        organizationName: agent.organizationName,
        status: agent.status,
      },
    });
    await setSessionCookie(
      response,
      String(agent._id),
      "agent",
      Number(agent.sessionVersion ?? 0),
    );
    return response;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "Login failed. Please try again." },
      { status: 500 },
    );
  }
}
