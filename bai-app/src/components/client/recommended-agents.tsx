"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { notifyError, notifySuccess } from "@/lib/toast";
import { CheckCircle2, Loader2, ShieldCheck, Sparkles } from "lucide-react";

type Agent = {
  id: string;
  name: string;
  description: string;
  category: string;
  provider: string;
  model: string;
  providerModels: { provider: string; model: string }[];
  language: string;
  integrationType: string;
  capabilities: string[];
  pricing: {
    pricePerTask: number | null;
    estimatedTokens: number | null;
    avgRuntimeMin: number | null;
  };
  supportedEnvironments: {
    general: boolean;
    private: boolean;
  };
};

export default function RecommendedAgents({ taskId }: { taskId: string }) {
  const router = useRouter();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectingId, setSelectingId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    fetch("/api/client/agents/recommended", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Unable to load approved agents.");
        return data;
      })
      .then((data) => {
        if (active) setAgents(Array.isArray(data.agents) ? data.agents : []);
      })
      .catch((error) => {
        if (active) notifyError(error instanceof Error ? error.message : "Unable to load approved agents.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const selectAgent = async (agentId: string) => {
    if (!taskId || selectingId) return;

    setSelectingId(agentId);
    try {
      const response = await fetch(`/api/client/tasks/${encodeURIComponent(taskId)}/select-agent`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agentId }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to select this agent.");
      }

      setSelectedId(agentId);
      notifySuccess("AI Agent selected for your task.");
    } catch (error) {
      notifyError(error instanceof Error ? error.message : "Unable to select this agent.");
    } finally {
      setSelectingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#707a8c]">
          TASK MATCHING
        </p>
        <h1 className="mt-2 text-[28px] font-bold leading-tight tracking-tight text-[#161821]">
          Approved AI Agents
        </h1>
        <p className="mt-2 max-w-[720px] text-[14px] leading-[22px] text-[#707a8c]">
          Review AI Agents that have passed the Admin approval process and choose one for your task.
        </p>
      </div>

      {!taskId && (
        <div className="rounded-xl border border-[#f0d9a8] bg-[#fffbeb] p-4 text-[13px] text-[#8a5a12]">
          No task was provided. Please create a task first before selecting an AI Agent.
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-[#e9ebf1] bg-white p-12 text-[13px] text-[#717a8e]">
          <Loader2 size={18} className="animate-spin" />
          Loading approved AI Agents…
        </div>
      ) : agents.length === 0 ? (
        <div className="rounded-xl border border-[#e9ebf1] bg-white p-10 text-center">
          <ShieldCheck size={30} className="mx-auto text-[#9aa2b1]" />
          <h2 className="mt-3 text-[16px] font-semibold text-[#161822]">No approved agents available</h2>
          <p className="mt-1 text-[13px] text-[#717a8e]">
            Approved AI Agents will appear here once they pass Admin review.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {agents.map((agent) => {
            const selected = selectedId === agent.id;
            const price = agent.pricing.pricePerTask;

            return (
              <article key={agent.id} className="flex flex-col rounded-xl border border-[#e9ebf1] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="inline-flex rounded-full bg-[#edf9f3] px-2.5 py-1 text-[10px] font-semibold text-[#13845b]">
                      <ShieldCheck size={12} className="mr-1" /> ADMIN APPROVED
                    </span>
                    <h2 className="mt-3 text-[16px] font-semibold text-[#161822]">{agent.name}</h2>
                    <p className="mt-1 text-[12px] text-[#717a8e]">{agent.provider} · {agent.model}</p>
                  </div>
                  <Sparkles size={19} className="shrink-0 text-[#645cff]" />
                </div>

                <p className="mt-4 text-[13px] leading-5 text-[#596273]">
                  {agent.description || "No description provided."}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {[agent.category, agent.integrationType, ...agent.capabilities].filter(Boolean).map((item) => (
                    <span key={item} className="rounded-full border border-[#e9ebf1] bg-[#f8f9fc] px-2.5 py-1 text-[10.5px] text-[#596273]">
                      {item}
                    </span>
                  ))}
                </div>

                {agent.providerModels.length > 1 && (
                  <div className="mt-3 rounded-lg bg-[#f8f9fc] p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-[#717a8e]">Available provider models</p>
                    {agent.providerModels.map((item, index) => (
                      <p key={`${item.provider}-${item.model}-${index}`} className="mt-1 text-[11.5px] text-[#4e5668]">
                        {item.provider} · {item.model}
                      </p>
                    ))}
                  </div>
                )}

                <div className="mt-auto grid grid-cols-2 gap-3 border-t border-[#f0f2f7] pt-4 mt-5">
                  <div>
                    <p className="text-[10px] uppercase tracking-wide text-[#8991a0]">Price per task</p>
                    <p className="mt-1 text-[17px] font-semibold text-[#161822]">
                      {price === null ? "Not set" : `$${price.toFixed(2)}`}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wide text-[#8991a0]">Avg. runtime</p>
                    <p className="mt-1 text-[14px] font-semibold text-[#161822]">
                      {agent.pricing.avgRuntimeMin ? `${agent.pricing.avgRuntimeMin} min` : "Not specified"}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 text-[11px] text-[#717a8e]">
                  {agent.supportedEnvironments.general && <span>General security</span>}
                  {agent.supportedEnvironments.private && <span>· Private environment</span>}
                  {agent.language && <span>· {agent.language}</span>}
                </div>

                <button
                  type="button"
                  disabled={!taskId || selectingId !== null || selectedId !== null}
                  onClick={() => selectAgent(agent.id)}
                  className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#645cff] text-[13px] font-semibold text-white transition hover:bg-[#534be6] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {selectingId === agent.id ? (
                    <><Loader2 size={15} className="animate-spin" /> Selecting…</>
                  ) : selected ? (
                    <><CheckCircle2 size={15} /> Selected</>
                  ) : (
                    "Choose this AI Agent"
                  )}
                </button>
              </article>
            );
          })}
        </div>
      )}

      <button
        type="button"
        onClick={() => router.push("/client/new-task")}
        className="text-[12.5px] font-medium text-[#645cff] hover:underline"
      >
        ← Back to New AI Task
      </button>
    </div>
  );
}
