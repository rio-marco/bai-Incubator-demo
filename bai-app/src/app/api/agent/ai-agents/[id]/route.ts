import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { getCurrentSession } from "@/lib/session";
import { AIAgent } from "@/lib/models/AIAgent";
import { toPublicAIAgent } from "@/lib/ai-agent-validation";

export const dynamic = "force-dynamic";

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export async function GET(
  _req: Request,
  { params }: { params: { id: string } },
) {
  try {
    const session = await getCurrentSession();
    if (!session || session.panel !== "agent") return unauthorized();

    const { id } = params;
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ error: "AI agent not found." }, { status: 404 });
    }

    await connectDB();
    const doc = await AIAgent.findOne({ _id: id, ownerAgentId: session.sub })
      .select("-customApi.apiKeyEncrypted")
      .lean();

    if (!doc) {
      return NextResponse.json({ error: "AI agent not found." }, { status: 404 });
    }

    return NextResponse.json(
      { agent: toPublicAIAgent(doc as unknown as Record<string, unknown>) },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Agent AI agent GET error:", error);
    return NextResponse.json({ error: "Unable to load AI agent." }, { status: 500 });
  }
}
