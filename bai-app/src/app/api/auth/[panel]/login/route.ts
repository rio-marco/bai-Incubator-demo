import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { verifyPassword, sanitizeEmail } from "@/lib/auth";
import { User } from "@/lib/models/User";
import { Agent } from "@/lib/models/Agent";

export async function POST(
  req: Request,
  { params }: { params: { panel: string } }
) {
  try {
    const { panel } = params;
    if (panel !== "client" && panel !== "agent") {
      return NextResponse.json({ error: "Invalid panel" }, { status: 400 });
    }

    const body = await req.json();
    const email = sanitizeEmail(body.email || "");
    const password = String(body.password || "");
    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }

    await connectDB();

    if (panel === "client") {
      const user = await User.findOne({ email });
      if (!user || !(await verifyPassword(password, user.passwordHash))) {
        return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
      }
      user.lastLoginAt = new Date();
      await user.save();
      return NextResponse.json({
        ok: true,
        panel: "client",
        account: { id: String(user._id), email: user.email, name: user.name, status: user.status },
      });
    }

    const agent = await Agent.findOne({ email });
    if (!agent || !(await verifyPassword(password, agent.passwordHash))) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }
    agent.lastLoginAt = new Date();
    await agent.save();
    return NextResponse.json({
      ok: true,
      panel: "agent",
      account: {
        id: String(agent._id),
        email: agent.email,
        organizationName: agent.organizationName,
        status: agent.status,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Login failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
