import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { getCurrentSession } from "@/lib/session";
import { AIAgent } from "@/lib/models/AIAgent";
import { AI_AGENT_REVIEW_STATUS } from "@/lib/ai-agent-shared";
import { toPublicAIAgent } from "@/lib/ai-agent-validation";

export const dynamic = "force-dynamic";

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export async function POST(
  req: Request,
  { params }: { params: { id: string } },
) {
  try {
    const session = await getCurrentSession();
    if (!session || session.panel !== "admin") return unauthorized();

    const { id } = params;
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ error: "AI agent not found." }, { status: 404 });
    }

    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    const action = String(body?.action ?? "").trim().toLowerCase();
    const reviewerComments = String(body?.reviewerComments ?? "").trim().slice(0, 5000);

    if (action !== "approve" && action !== "reject") {
      return NextResponse.json({ error: "Action must be approve or reject." }, { status: 400 });
    }
    if (action === "reject" && reviewerComments.length < 3) {
      return NextResponse.json({ error: "Reviewer comments are required when rejecting." }, { status: 400 });
    }

    await connectDB();
    const doc = await AIAgent.findById(id).select("-customApi.apiKeyEncrypted");
    if (!doc) {
      return NextResponse.json({ error: "AI agent not found." }, { status: 404 });
    }

    doc.reviewStatus = action === "approve" ? AI_AGENT_REVIEW_STATUS.APPROVED : AI_AGENT_REVIEW_STATUS.REJECTED;
    doc.reviewerComments = reviewerComments;
    doc.reviewedAt = new Date();
    doc.reviewedByAdminId = new mongoose.Types.ObjectId(session.sub);
    await doc.save();

    return NextResponse.json({
      ok: true,
      agent: toPublicAIAgent(doc.toObject() as unknown as Record<string, unknown>),
    });
  } catch (error) {
    console.error("Admin AI agent review error:", error);
    return NextResponse.json({ error: "Unable to update review status." }, { status: 500 });
  }
}
