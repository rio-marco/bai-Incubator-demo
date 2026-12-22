import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getCurrentSession } from "@/lib/session";
import { AIAgent } from "@/lib/models/AIAgent";
import { Agent } from "@/lib/models/Agent";
import { toPublicAIAgent } from "@/lib/ai-agent-validation";

export const dynamic = "force-dynamic";

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export async function GET(req: Request) {
  try {
    const session = await getCurrentSession();
    if (!session || session.panel !== "admin") return unauthorized();

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const filter: Record<string, unknown> = {};
    if (status === "Pending" || status === "Approved" || status === "Rejected") {
      filter.reviewStatus = status;
    }

    await connectDB();
    const docs = await AIAgent.find(filter)
      .select("-customApi.apiKeyEncrypted")
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();

    const ownerIds = Array.from(new Set(docs.map((d) => String(d.ownerAgentId))));
    const owners = ownerIds.length
      ? await Agent.find({ _id: { $in: ownerIds } })
          .select("_id organizationName contactPerson email")
          .lean()
      : [];
    const ownerMap = new Map(owners.map((o) => [String(o._id), o]));

    const agents = docs.map((d) => {
      const owner = ownerMap.get(String(d.ownerAgentId));
      return {
        ...toPublicAIAgent(d as unknown as Record<string, unknown>),
        owner: owner
          ? {
              id: String(owner._id),
              organizationName: owner.organizationName ?? "",
              contactPerson: owner.contactPerson ?? "",
              email: owner.email ?? "",
            }
          : null,
      };
    });

    return NextResponse.json({ agents }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Admin AI agents GET error:", error);
    return NextResponse.json({ error: "Unable to load AI agent submissions." }, { status: 500 });
  }
}
