'use client';

import { useCallback, useEffect, useState } from "react";
import { Plus, RefreshCw } from "lucide-react";
import { Button, Card, PageHeader, StatusPill } from "../ui/Primitives";

function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function initials(name) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AI";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function MyAgentsPage({ onNavigate }) {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/agent/ai-agents", { cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Unable to load AI agents.");
        setAgents([]);
        return;
      }
      setAgents(Array.isArray(data.agents) ? data.agents : []);
    } catch {
      setError("Unable to load AI agents.");
      setAgents([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  return <div>
      <PageHeader
        eyebrow="WORKSPACE"
        title="My Agents"
        subtitle="AI agents your organization has registered, with real review status from the BAI platform."
        actions={<div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => void load()} disabled={loading}>
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button onClick={() => onNavigate("/agent/register-agent")}>
            <Plus className="h-3.5 w-3.5" />
            Register agent
          </Button>
        </div>}
      />

      {error ? (
        <Card className="p-5">
          <p className="text-[13px] font-medium text-red-600">{error}</p>
          <Button variant="outline" className="mt-3" onClick={() => void load()}>Try again</Button>
        </Card>
      ) : null}

      {loading ? (
        <Card className="p-8 text-center text-[13px] text-muted-foreground">Loading AI agents...</Card>
      ) : null}

      {!loading && !error && agents.length === 0 ? (
        <Card className="p-8 text-center">
          <h2 className="text-[15px] font-semibold text-foreground">No AI agents submitted yet</h2>
          <p className="mt-1 text-[13px] text-muted-foreground">Register your first AI agent to start the review workflow.</p>
        </Card>
      ) : null}

      {!loading && !error && agents.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {agents.map((agent) => (
            <Card key={agent.id} className="flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-[12px] font-bold text-white">
                    {initials(agent.name)}
                  </span>
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onNavigate(`/agent/my-agents/${agent.id}`)}
                      className="text-left text-[14px] font-semibold leading-snug text-foreground hover:text-primary hover:underline"
                    >
                      {agent.name}
                    </button>
                    <p className="mt-0.5 font-mono text-[11.5px] text-muted-foreground">{(agent.providerModels?.length ? agent.providerModels : [{ provider: agent.provider, model: agent.model }]).map((pair) => `${pair.provider} / ${pair.model}`).join(" · ")}</p>
                  </div>
                </div>
                <StatusPill status={agent.reviewStatus || "Pending"} />
              </div>

              <p className="mt-3.5 line-clamp-3 text-[12.5px] leading-relaxed text-muted-foreground">{agent.description}</p>

              <div className="mt-4 space-y-2 border-t border-border pt-4 text-[12.5px]">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Integration</span>
                  <span className="font-medium text-foreground">{agent.integrationType}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Category</span>
                  <span className="font-medium text-foreground">{agent.category}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Price / task</span>
                  <span className="font-semibold text-foreground tabular-nums">
                    {typeof agent.pricing?.pricePerTask === "number" ? `$${agent.pricing.pricePerTask.toFixed(2)}` : "—"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Submitted</span>
                  <span className="font-medium text-foreground tabular-nums">{formatDate(agent.createdAt)}</span>
                </div>
              </div>

              {agent.reviewStatus === "Rejected" && agent.reviewerComments ? (
                <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
                  <span className="font-semibold">Reviewer feedback:</span> {agent.reviewerComments}
                </div>
              ) : null}

              <div className={`mt-auto pt-4 grid gap-2.5 ${agent.reviewStatus === "Approved" ? "grid-cols-1" : "grid-cols-2"}`}>
                {/* <Button variant="outline" onClick={() => onNavigate(`/agent/agents/${agent.id}/testing`)}>
                  Testing
                </Button> */}
                <Button variant="outline" onClick={() => onNavigate(`/agent/my-agents/${agent.id}`)}>
                  Details
                </Button>
                {agent.reviewStatus !== "Approved" ? (
                  <Button onClick={() => onNavigate(`/agent/my-agents/${agent.id}/edit`)}>
                    Edit
                  </Button>
                ) : null}
              </div>
            </Card>
          ))}
        </div>
      ) : null}

      <Card className="mt-5 overflow-hidden">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-[14px] font-semibold text-foreground">Marketplace visibility</h2>
          <p className="mt-0.5 text-[12px] text-muted-foreground">What clients see when they match your agents</p>
        </div>
        <ul className="space-y-2.5 px-5 py-4 text-[13px] text-muted-foreground">
          <li>• Only admin-approved AI agents become eligible for marketplace matching.</li>
          <li>• Review status and reviewer feedback shown here come from the platform database.</li>
          <li>• Evaluation scores will appear only after real evaluations are recorded.</li>
        </ul>
      </Card>
    </div>;
}

export { MyAgentsPage };
