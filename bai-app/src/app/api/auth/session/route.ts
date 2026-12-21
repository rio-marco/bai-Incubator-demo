import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/session";
import { User } from "@/lib/models/User";
import { Agent } from "@/lib/models/Agent";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getCurrentSession();

    if (!session || session.panel === "admin") {
      return NextResponse.json(
        { authenticated: false, user: null },
        {
          status: 401,
          headers: { "Cache-Control": "no-store" },
        },
      );
    }

    if (session.panel === "client") {
      const user = await User.findById(session.sub)
        .select("_id email name status")
        .lean();

      if (!user) {
        return NextResponse.json(
          { authenticated: false, user: null },
          { status: 401 },
        );
      }

      return NextResponse.json(
        {
          authenticated: true,
          user: {
            id: String(user._id),
            email: user.email,
            name: user.name,
            role: "client",
            status: user.status,
          },
        },
        { headers: { "Cache-Control": "no-store" } },
      );
    }

    const agent = await Agent.findById(session.sub)
      .select("_id email organizationName contactPerson status")
      .lean();

    if (!agent) {
      return NextResponse.json(
        { authenticated: false, user: null },
        { status: 401 },
      );
    }

    return NextResponse.json(
      {
        authenticated: true,
        user: {
          id: String(agent._id),
          email: agent.email,
          name: agent.contactPerson,
          organizationName: agent.organizationName,
          role: "agent",
          status: agent.status,
        },
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Session API error:", error);

    return NextResponse.json(
      { error: "Unable to verify session." },
      { status: 500 },
    );
  }
}
