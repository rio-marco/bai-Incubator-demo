import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getCurrentSession } from "@/lib/session";
import { AIAgent } from "@/lib/models/AIAgent";
import { Task, type TaskDocument } from "@/lib/models/Task";
import { AI_AGENT_REVIEW_STATUS } from "@/lib/ai-agent-shared";

export const dynamic = "force-dynamic";

function isDateOnly(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export async function POST(request: NextRequest) {
  try {
    const session = await getCurrentSession();

    if (!session || session.panel !== "client") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }

    const data = body as Record<string, unknown>;
    const description = typeof data.description === "string" ? data.description.trim() : "";
    const duration = data.duration;

    if (description.length < 10 || description.length > 10000) {
      return NextResponse.json(
        { error: "Task description must be between 10 and 10,000 characters." },
        { status: 400 },
      );
    }

    if (duration !== "one-time" && duration !== "ongoing") {
      return NextResponse.json({ error: "Invalid task duration." }, { status: 400 });
    }

    const rawSources = Array.isArray(data.sources) ? data.sources : [];
    if (
      rawSources.length > 50 ||
      rawSources.some((source) => typeof source !== "string" || source.trim().length > 200)
    ) {
      return NextResponse.json({ error: "Invalid task sources." }, { status: 400 });
    }

    const sources = Array.from(new Set(rawSources.map((source) => (source as string).trim()).filter(Boolean)));

    let recurringSchedule:
      | {
          frequency: string;
          timeZone: string;
          startDate: Date;
          endDate: Date | null;
          tokenBudgetPerExecution: number;
          maximumRecurringBudget: string;
        }
      | undefined;

    if (duration === "ongoing") {
      const schedule = (
        data.recurringSchedule && typeof data.recurringSchedule === "object"
          ? data.recurringSchedule
          : {}
      ) as Record<string, unknown>;

      const frequency = schedule.frequency as "Daily" | "Weekly" | "Monthly" | "Custom";
      const timeZone = typeof schedule.timeZone === "string" ? schedule.timeZone.trim() : "";
      const startDate = schedule.startDate;
      const endDate = schedule.endDate;
      const tokenBudget = Number(schedule.tokenBudgetPerExecution);
      const maximumBudget =
        typeof schedule.maximumRecurringBudget === "string"
          ? schedule.maximumRecurringBudget.trim()
          : "";

      if (!["Daily", "Weekly", "Monthly", "Custom"].includes(String(frequency))) {
        return NextResponse.json({ error: "Select a valid schedule frequency." }, { status: 400 });
      }

      let today: string;
      try {
        new Intl.DateTimeFormat("en-US", { timeZone }).format(new Date());
        const parts = new Intl.DateTimeFormat("en-CA", {
          timeZone,
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        }).formatToParts(new Date());
        const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
        today = `${values.year}-${values.month}-${values.day}`;
      } catch {
        return NextResponse.json({ error: "Select a valid time zone." }, { status: 400 });
      }

      if (!isDateOnly(startDate) || startDate < today) {
        return NextResponse.json(
          { error: "Start date must be today or a future date." },
          { status: 400 },
        );
      }

      if (endDate !== null && endDate !== undefined && endDate !== "") {
        if (!isDateOnly(endDate) || endDate < startDate || endDate < today) {
          return NextResponse.json(
            { error: "End date must be on or after the start date." },
            { status: 400 },
          );
        }
      }

      if (!Number.isSafeInteger(tokenBudget) || tokenBudget < 1 || tokenBudget > 100000000) {
        return NextResponse.json(
          { error: "Token budget per execution must be a positive whole number." },
          { status: 400 },
        );
      }

      if (maximumBudget.length > 100) {
        return NextResponse.json(
          { error: "Maximum recurring budget must be 100 characters or fewer." },
          { status: 400 },
        );
      }

      recurringSchedule = {
        frequency: String(frequency),
        timeZone,
        startDate: new Date(`${startDate}T00:00:00.000Z`),
        endDate: isDateOnly(endDate) ? new Date(`${endDate}T00:00:00.000Z`) : null,
        tokenBudgetPerExecution: tokenBudget,
        maximumRecurringBudget: maximumBudget,
      };
    }

    await connectDB();

    const approvedAgents = await AIAgent.find({
      reviewStatus: AI_AGENT_REVIEW_STATUS.APPROVED,
    }).select("pricing.pricePerTask").lean();

    const prices = approvedAgents
      .map((agent) => Number(agent.pricing?.pricePerTask))
      .filter((price) => Number.isFinite(price) && price >= 0.01);

    const estimatedTokens = Math.max(1, Math.ceil(description.length / 4));

    const task = await Task.create({
      clientId: session.sub,
      description,
      sources,
      duration,
      ...(recurringSchedule ? { recurringSchedule } : {}),
      estimatedTokens,
      estimatedCostMin: prices.length ? Math.min(...prices) : null,
      estimatedCostMax: prices.length ? Math.max(...prices) : null,
      status: "PENDING_AGENT_SELECTION",
    } as unknown as TaskDocument);

    return NextResponse.json(
      {
        success: true,
        task: {
          id: String(task._id),
          status: task.status,
          estimatedTokens: task.estimatedTokens,
          estimatedCostMin: task.estimatedCostMin,
          estimatedCostMax: task.estimatedCostMax,
        },
      },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Client task creation error:", error);
    return NextResponse.json(
      { error: "Unable to create your task. Please try again." },
      { status: 500 },
    );
  }
}
