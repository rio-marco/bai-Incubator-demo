import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { hashPassword, sanitizeEmail } from "@/lib/auth";
import { User } from "@/lib/models/User";
import { Agent } from "@/lib/models/Agent";
import { Developer } from "@/lib/models/Developer";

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
    if (password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
    }

    await connectDB();

    if (panel === "client") {
      const name = String(body.name || "").trim();
      if (!name) return NextResponse.json({ error: "Primary contact name is required" }, { status: 400 });
      const existing = await User.findOne({ email });
      if (existing) return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });

      const user = await User.create({
        email,
        passwordHash: await hashPassword(password),
        name,
        companyName: String(body.companyName || "").trim(),
        country: String(body.country || "").trim(),
        companySize: String(body.companySize || "").trim(),
      });

      return NextResponse.json({
        ok: true,
        panel: "client",
        account: { id: String(user._id), email: user.email, name: user.name, status: user.status },
      });
    }

    // agent
    const organizationName = String(body.organizationName || "").trim();
    const contactPerson = String(body.contactPerson || "").trim();
    if (!organizationName || !contactPerson) {
      return NextResponse.json({ error: "Organization name and contact person are required" }, { status: 400 });
    }
    const existing = await Agent.findOne({ email });
    if (existing) return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });

    const agent = await Agent.create({
      email,
      passwordHash: await hashPassword(password),
      organizationName,
      contactPerson,
      country: String(body.country || "").trim(),
      organizationType: String(body.organizationType || "").trim(),
      website: String(body.website || "").trim(),
    });

    // Create owner developer record for the registering contact.
    await Developer.create({
      agentId: agent._id,
      email,
      passwordHash: agent.passwordHash,
      name: contactPerson,
      role: "OWNER",
      status: "ACTIVE",
      permissions: [],
    });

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
    const message = err instanceof Error ? err.message : "Registration failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
