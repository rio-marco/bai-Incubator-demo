import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { getCurrentSession } from "@/lib/session";
import { AIAgent } from "@/lib/models/AIAgent";
import {
  AI_AGENT_INTEGRATION_TYPE,
  AI_AGENT_REVIEW_STATUS,
} from "@/lib/ai-agent-shared";
import {
  validateAIAgentCreateInput,
  toPublicAIAgent,
} from "@/lib/ai-agent-validation";
import {
  encryptSecret,
  getCredentialEncryptionError,
} from "@/lib/ai-agent-crypto";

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


export async function PUT(
  req: Request,
  { params }: { params: { id: string } },
) {
  try {
    const session = await getCurrentSession();
    if (!session || session.panel !== "agent") return unauthorized();

    const { id } = params;
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ error: "AI agent not found." }, { status: 404 });
    }

    const body = await req.json().catch(() => null);
    const parsed = validateAIAgentCreateInput(body, { allowMissingApiKey: true });
    if ("error" in parsed) {
      return NextResponse.json({ error: parsed.error }, { status: parsed.status });
    }

    await connectDB();

    const existing = await AIAgent.findOne({
      _id: id,
      ownerAgentId: session.sub,
    }).select("+customApi.apiKeyEncrypted");

    if (!existing) {
      return NextResponse.json({ error: "AI agent not found." }, { status: 404 });
    }

    if (existing.reviewStatus === AI_AGENT_REVIEW_STATUS.APPROVED) {
      return NextResponse.json(
        { error: "Approved AI agents cannot be edited." },
        { status: 409 },
      );
    }

    const input = parsed.value;
    const setFields: Record<string, unknown> = {
      name: input.name,
      description: input.description,
      category: input.category,
      provider: input.provider,
      model: input.model,
      providerModels: input.providerModels,
      language: input.language,
      integrationType: input.integrationType,
      endpoint: input.endpoint,
      capabilities: input.capabilities,
      modelConfig: input.modelConfig,
      pricing: input.pricing,
      security: input.security,
      reviewStatus: AI_AGENT_REVIEW_STATUS.PENDING,
      reviewerComments: "",
      reviewedAt: null,
      reviewedByAdminId: null,
    };

    const unsetFields: Record<string, 1> = {};

    if (input.integrationType === AI_AGENT_INTEGRATION_TYPE.MCP) {
      setFields.mcp = input.mcp;
      unsetFields.customApi = 1;
    } else if (input.customApi) {
      const previousCustomApi = existing.customApi;
      let encryptedKey = previousCustomApi?.apiKeyEncrypted || "";

      if (input.customApi.apiKeyPlain.trim()) {
        const configError = getCredentialEncryptionError();
        if (configError) {
          return NextResponse.json(
            { error: "Server credential encryption is not configured. Contact the platform administrator." },
            { status: 500 },
          );
        }
        encryptedKey = encryptSecret(input.customApi.apiKeyPlain);
      }

      if (!encryptedKey) {
        return NextResponse.json(
          { error: "API key is required for this Custom API integration." },
          { status: 400 },
        );
      }

      setFields.customApi = {
        requestFormat: input.customApi.requestFormat,
        responseFormat: input.customApi.responseFormat,
        apiKeyEncrypted: encryptedKey,
        apiKeyConfigured: true,
        healthCheckEndpoint: input.customApi.healthCheckEndpoint,
        webhookEndpoint: input.customApi.webhookEndpoint,
      };
      unsetFields.mcp = 1;
    }

    const updated = await AIAgent.findOneAndUpdate(
      {
        _id: id,
        ownerAgentId: session.sub,
        reviewStatus: {
          $in: [
            AI_AGENT_REVIEW_STATUS.PENDING,
            AI_AGENT_REVIEW_STATUS.REJECTED,
          ],
        },
      },
      {
        $set: setFields,
        ...(Object.keys(unsetFields).length ? { $unset: unsetFields } : {}),
      },
      { new: true, runValidators: true },
    )
      .select("-customApi.apiKeyEncrypted")
      .lean();

    if (!updated) {
      return NextResponse.json(
        { error: "This AI agent can no longer be edited because its review status has changed." },
        { status: 409 },
      );
    }

    return NextResponse.json(
      {
        message: "AI agent updated and resubmitted for review.",
        agent: toPublicAIAgent(updated as unknown as Record<string, unknown>),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Agent AI agent PUT error:", error);
    return NextResponse.json(
      { error: "Unable to update AI agent." },
      { status: 500 },
    );
  }
}
