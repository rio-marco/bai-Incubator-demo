import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getCurrentSession } from "@/lib/session";
import { AIAgent } from "@/lib/models/AIAgent";
import { AI_AGENT_INTEGRATION_TYPE, AI_AGENT_REVIEW_STATUS } from "@/lib/ai-agent-shared";
import { encryptSecret, getCredentialEncryptionError } from "@/lib/ai-agent-crypto";
import { toPublicAIAgent, validateAIAgentCreateInput } from "@/lib/ai-agent-validation";

export const dynamic = "force-dynamic";

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export async function GET() {
  try {
    const session = await getCurrentSession();
    if (!session || session.panel !== "agent") return unauthorized();

    await connectDB();
    const docs = await AIAgent.find({ ownerAgentId: session.sub })
      .select("-customApi.apiKeyEncrypted")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(
      { agents: docs.map((d) => toPublicAIAgent(d as unknown as Record<string, unknown>)) },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Agent AI agents GET error:", error);
    return NextResponse.json({ error: "Unable to load AI agents." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getCurrentSession();
    if (!session || session.panel !== "agent") return unauthorized();

    const body = await req.json().catch(() => null);
    const parsed = validateAIAgentCreateInput(body);
    if ("error" in parsed) {
      return NextResponse.json({ error: parsed.error }, { status: parsed.status });
    }

    const input = parsed.value;
    let apiKeyEncrypted: string | undefined;
    if (input.integrationType === AI_AGENT_INTEGRATION_TYPE.CUSTOM_API) {
      const configError = getCredentialEncryptionError();
      if (configError) {
        return NextResponse.json(
          { error: "Server credential encryption is not configured. Contact the platform administrator." },
          { status: 500 },
        );
      }
      try {
        apiKeyEncrypted = encryptSecret(input.customApi!.apiKeyPlain);
      } catch (error) {
        console.error("AI agent credential encryption failed:", error);
        return NextResponse.json(
          { error: "Unable to securely store the API key. Contact the platform administrator." },
          { status: 500 },
        );
      }
    }

    await connectDB();

    const doc = await AIAgent.create({
      ownerAgentId: session.sub,
      name: input.name,
      description: input.description,
      category: input.category,
      provider: input.provider,
      model: input.model,
      providerModels: input.providerModels,
      language: input.language,
      integrationType: input.integrationType,
      endpoint: input.endpoint,
      ...(input.mcp
        ? {
            mcp: {
              authentication: input.mcp.authentication,
              protocolVersion: input.mcp.protocolVersion,
              tools: input.mcp.tools,
            },
          }
        : {}),
      ...(input.customApi
        ? {
            customApi: {
              requestFormat: input.customApi.requestFormat,
              responseFormat: input.customApi.responseFormat,
              apiKeyEncrypted,
              apiKeyConfigured: true,
              healthCheckEndpoint: input.customApi.healthCheckEndpoint,
              webhookEndpoint: input.customApi.webhookEndpoint,
            },
          }
        : {}),
      capabilities: input.capabilities,
      modelConfig: input.modelConfig,
      pricing: input.pricing,
      security: input.security,
      reviewStatus: AI_AGENT_REVIEW_STATUS.PENDING,
      reviewerComments: "",
      reviewedAt: null,
      reviewedByAdminId: null,
    });

    const safe = doc.toObject() as unknown as Record<string, unknown>;
    // Ensure encrypted key is never included in response.
    if (safe.customApi && typeof safe.customApi === "object") {
      delete (safe.customApi as Record<string, unknown>).apiKeyEncrypted;
    }

    return NextResponse.json(
      { ok: true, agent: toPublicAIAgent(safe) },
      { status: 201 },
    );
  } catch (error) {
    console.error("Agent AI agents POST error:", error);
    // Do not leak internals or secrets.
    return NextResponse.json({ error: "Unable to submit AI agent." }, { status: 500 });
  }
}
