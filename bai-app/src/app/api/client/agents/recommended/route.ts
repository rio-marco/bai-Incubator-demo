import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getCurrentSession } from "@/lib/session";
import { AIAgent } from "@/lib/models/AIAgent";
import { AI_AGENT_REVIEW_STATUS } from "@/lib/ai-agent-shared";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getCurrentSession();

    if (!session || session.panel !== "client") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const agents = await AIAgent.find({
      reviewStatus: AI_AGENT_REVIEW_STATUS.APPROVED,
    })
      .select(
        "name description category provider model providerModels language integrationType capabilities pricing security.supportedEnvironments.general security.supportedEnvironments.private createdAt",
      )
      .sort({ createdAt: -1 })
      .lean();

    const safeAgents = agents.map((agent) => ({
      id: String(agent._id),
      name: agent.name,
      description: agent.description,
      category: agent.category,
      provider: agent.provider,
      model: agent.model,
      providerModels: agent.providerModels?.length
        ? agent.providerModels.map((item) => ({
            provider: item.provider,
            model: item.model,
          }))
        : [{ provider: agent.provider, model: agent.model }],
      language: agent.language,
      integrationType: agent.integrationType,
      capabilities: agent.capabilities ?? [],
      pricing: {
        pricePerTask: agent.pricing?.pricePerTask ?? null,
        estimatedTokens: agent.pricing?.estimatedTokens ?? null,
        avgRuntimeMin: agent.pricing?.avgRuntimeMin ?? null,
      },
      supportedEnvironments: {
        general: Boolean(agent.security?.supportedEnvironments?.general),
        private: Boolean(agent.security?.supportedEnvironments?.private),
      },
    }));

    return NextResponse.json(
      { agents: safeAgents },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Client recommended agents GET error:", error);
    return NextResponse.json(
      { error: "Unable to load approved AI agents." },
      { status: 500 },
    );
  }
}
