'use client';

import { useCallback, useEffect, useState } from "react";
import { Check, Clock, Lock, Pencil, RefreshCw, XCircle } from "lucide-react";
import { Button, Card, PageHeader, StatusPill } from "../ui/Primitives";

function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
}

function stageState(reviewStatus, stage) {
  // Only reflect real known facts; do not fabricate completed review steps.
  if (stage.key === "submitted") return "done";
  if (reviewStatus === "Pending") return stage.key === "admin" ? "current" : "pending";
  if (reviewStatus === "Approved") return stage.key === "decision" || stage.key === "admin" ? "done" : "pending";
  if (reviewStatus === "Rejected") return stage.key === "decision" || stage.key === "admin" ? "done" : "pending";
  return "pending";
}

const STAGES = [
  { key: "submitted", title: "Submission received", desc: "Your AI agent submission was saved and queued for admin review." },
  { key: "admin", title: "Admin review", desc: "A BAI admin reviews the integration details, security declarations, and listing readiness." },
  { key: "decision", title: "Decision recorded", desc: "Approval or rejection is recorded with reviewer feedback when available." },
];

function DetailRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border py-2.5 text-[13px] last:border-b-0">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="max-w-[65%] text-right font-medium text-foreground break-words">{value || "—"}</dd>
    </div>
  );
}

function AgentApprovalPage({ agentId, onNavigate }) {
  const [agent, setAgent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);

  const load = useCallback(async () => {
    if (!agentId) {
      setAgent(null);
      setNotFound(true);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    setNotFound(false);
    try {
      const res = await fetch(`/api/agent/ai-agents/${encodeURIComponent(agentId)}`, { cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (res.status === 404) {
        setNotFound(true);
        setAgent(null);
        return;
      }
      if (!res.ok) {
        setError(data.error || "Unable to load AI agent.");
        setAgent(null);
        return;
      }
      setAgent(data.agent ?? null);
    } catch {
      setError("Unable to load AI agent.");
      setAgent(null);
    } finally {
      setLoading(false);
    }
  }, [agentId]);

  useEffect(() => { void load(); }, [load]);

  if (loading) return <Card className="p-8 text-center text-[13px] text-muted-foreground">Loading AI agent...</Card>;

  if (error) {
    return (
      <Card className="p-6">
        <p className="text-[13px] font-medium text-red-600">{error}</p>
        <Button variant="outline" className="mt-3" onClick={() => void load()}>
          <RefreshCw className="h-3.5 w-3.5" />Try again
        </Button>
      </Card>
    );
  }

  if (notFound || !agent) {
    return (
      <Card className="p-6">
        <h2 className="text-[15px] font-semibold text-foreground">AI agent not found</h2>
        <p className="mt-1 text-[13px] text-muted-foreground">This submission does not exist or you do not have access to it.</p>
      </Card>
    );
  }

  const pending = agent.reviewStatus === "Pending";
  const approved = agent.reviewStatus === "Approved";
  const rejected = agent.reviewStatus === "Rejected";

  return <div>
      <PageHeader
        eyebrow={`${agent.name.toUpperCase()} · SUBMITTED ${formatDate(agent.createdAt).toUpperCase()}`}
        title="AI Agent Review Status"
        subtitle="Review status is based on the saved submission record. This page does not allow provider self-approval."
        actions={<div className="flex items-center gap-2">
          {agent.reviewStatus !== "Approved" ? (
            <Button onClick={() => onNavigate(`/agent/my-agents/${agent.id}/edit`)}>
              <Pencil className="h-3.5 w-3.5" />Edit
            </Button>
          ) : null}
          <Button variant="outline" onClick={() => void load()}><RefreshCw className="h-3.5 w-3.5" />Refresh</Button>
          <StatusPill status={agent.reviewStatus || "Pending"} />
        </div>}
      />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          <Card className="overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-[14px] font-semibold text-foreground">Review progress</h2>
              <p className="mt-0.5 text-[12px] text-muted-foreground">Only real submission and review records are shown.</p>
            </div>
            <ol className="px-5 py-5">
              {STAGES.map((stage, idx) => {
                const state = stageState(agent.reviewStatus, stage);
                const isLast = idx === STAGES.length - 1;
                const done = state === "done";
                const current = state === "current";
                return (
                  <li key={stage.key} className="relative flex gap-4 pb-6 last:pb-0">
                    {!isLast ? <span aria-hidden="true" className={`absolute left-[11px] top-6 h-[calc(100%-16px)] w-[1.5px] ${done ? "bg-[#ccefd9]" : "bg-border"}`} /> : null}
                    <span className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${done ? "bg-success text-white" : current ? "bg-accent text-primary ring-1 ring-primary/25" : "bg-secondary text-muted-foreground"}`}>
                      {done ? <Check className="h-3.5 w-3.5 stroke-[2.5]" /> : idx + 1}
                    </span>
                    <div className="min-w-0 pt-0.5">
                      <p className="text-[13.5px] font-semibold text-foreground leading-tight">{stage.title}</p>
                      <p className="mt-1 text-[12.5px] text-muted-foreground">{stage.desc}</p>
                      <p className={`mt-1.5 text-[10.5px] font-semibold uppercase tracking-[0.055em] ${done ? "text-success" : current ? "text-primary" : "text-muted-foreground"}`}>
                        {stage.key === "submitted" ? `Submitted ${formatDate(agent.createdAt)}` : current ? "Pending admin review" : done ? (agent.reviewedAt ? `Recorded ${formatDate(agent.reviewedAt)}` : "Recorded") : "Not started"}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </Card>

          <Card className="overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-[14px] font-semibold text-foreground">Submitted configuration</h2>
              <p className="mt-0.5 text-[12px] text-muted-foreground">Saved details for this AI agent submission.</p>
            </div>
            <div className="px-5 py-2">
              <dl>
                <DetailRow label="Name" value={agent.name} />
                <DetailRow label="Category" value={agent.category} />
                <DetailRow label="Provider / model" value={(agent.providerModels?.length ? agent.providerModels : [{ provider: agent.provider, model: agent.model }]).map((pair) => `${pair.provider} / ${pair.model}`).join(" · ")} />
                <DetailRow label="Language" value={agent.language} />
                <DetailRow label="Integration type" value={agent.integrationType} />
                <DetailRow label="Endpoint" value={agent.endpoint} />
                <DetailRow label="Capabilities" value={(agent.capabilities || []).join(", ")} />
                <DetailRow label="Price per task" value={typeof agent.pricing?.pricePerTask === "number" ? `$${agent.pricing.pricePerTask.toFixed(2)}` : "—"} />
                <DetailRow label="Estimated tokens" value={agent.pricing?.estimatedTokens ?? "—"} />
                <DetailRow label="Avg runtime (min)" value={agent.pricing?.avgRuntimeMin ?? "—"} />
                <DetailRow label="Context window" value={agent.modelConfig?.contextWindow ?? "—"} />
                <DetailRow label="Max input tokens" value={agent.modelConfig?.maxInputTokens ?? "—"} />
                <DetailRow label="Max output tokens" value={agent.modelConfig?.maxOutputTokens ?? "—"} />
                <DetailRow label="Rate limit / min" value={agent.modelConfig?.rateLimitPerMinute ?? "—"} />
              </dl>
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-[14px] font-semibold text-foreground">Integration & security details</h2>
            </div>
            <div className="px-5 py-2">
              <dl>
                {agent.integrationType === "MCP connector" ? (
                  <>
                    <DetailRow label="MCP authentication" value={agent.mcp?.authentication} />
                    <DetailRow label="MCP protocol version" value={agent.mcp?.protocolVersion} />
                    <DetailRow label="MCP tools" value={(agent.mcp?.tools || []).join(", ")} />
                  </>
                ) : (
                  <>
                    <DetailRow label="Request format" value={agent.customApi?.requestFormat} />
                    <DetailRow label="Response format" value={agent.customApi?.responseFormat} />
                    <DetailRow label="API key" value={agent.customApi?.apiKeyConfigured ? "Configured (stored encrypted)" : "Not configured"} />
                    <DetailRow label="Health-check endpoint" value={agent.customApi?.healthCheckEndpoint} />
                    <DetailRow label="Webhook endpoint" value={agent.customApi?.webhookEndpoint} />
                  </>
                )}
                <DetailRow label="Data handling" value={agent.security?.dataHandling} />
                <DetailRow label="Data retention" value={agent.security?.dataRetention} />
                <DetailRow label="Credential management" value={agent.security?.credentialManagement} />
                <DetailRow label="Access permissions" value={agent.security?.accessPermissions} />
                <DetailRow label="Network requirements" value={agent.security?.networkRequirements} />
                <DetailRow label="Supported environments" value={[
                  agent.security?.supportedEnvironments?.general ? "General security" : null,
                  agent.security?.supportedEnvironments?.private ? "Private high-security" : null,
                ].filter(Boolean).join(", ") || "—"} />
              </dl>
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="p-5">
            <h2 className="text-[14px] font-semibold text-foreground">Status summary</h2>
            <dl className="mt-4 space-y-3 text-[13px]">
              <div className="flex items-center justify-between"><dt className="text-muted-foreground">Submitted</dt><dd className="font-semibold text-foreground tabular-nums">{formatDate(agent.createdAt)}</dd></div>
              <div className="flex items-center justify-between"><dt className="text-muted-foreground">Review status</dt><dd><StatusPill status={agent.reviewStatus || "Pending"} /></dd></div>
              <div className="flex items-center justify-between"><dt className="text-muted-foreground">Reviewed at</dt><dd className="font-semibold text-foreground tabular-nums">{agent.reviewedAt ? formatDate(agent.reviewedAt) : "—"}</dd></div>
              <div className="flex items-center justify-between"><dt className="text-muted-foreground">Marketplace</dt><dd><StatusPill status={approved ? "Active" : rejected ? "Suspended" : "Pending"} /></dd></div>
            </dl>
          </Card>

          <Card className="p-5">
            <h2 className="text-[14px] font-semibold text-foreground">Reviewer feedback</h2>
            {agent.reviewerComments ? (
              <div className={`mt-3.5 rounded-xl p-3.5 ${rejected ? "border border-red-200 bg-red-50" : "border border-emerald-200 bg-emerald-50"}`}>
                <div className="flex items-start gap-2">
                  {rejected ? <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" /> : <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />}
                  <div>
                    <p className={`text-[12.5px] font-semibold ${rejected ? "text-red-700" : "text-emerald-800"}`}>
                      {rejected ? "Submission rejected" : "Reviewer comments"}
                    </p>
                    <p className={`mt-1 text-[12px] leading-relaxed ${rejected ? "text-red-700" : "text-emerald-800"}`}>{agent.reviewerComments}</p>
                    {agent.reviewedAt ? <p className={`mt-2 text-[10.5px] font-medium uppercase tracking-[0.05em] ${rejected ? "text-red-600/80" : "text-emerald-700/80"}`}>{formatDate(agent.reviewedAt)}</p> : null}
                  </div>
                </div>
              </div>
            ) : pending ? (
              <div className="mt-3.5 rounded-xl border border-border bg-[#fbfcfe] p-3.5 text-[12.5px] text-muted-foreground">
                <div className="flex items-start gap-2">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <p>Admin review is pending. Reviewer feedback will appear here after a decision is recorded.</p>
                </div>
              </div>
            ) : (
              <p className="mt-3.5 text-[12.5px] text-muted-foreground">No reviewer comments were recorded.</p>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="text-[14px] font-semibold text-foreground">Important</h2>
            <ul className="mt-3.5 space-y-3 text-[12.5px] text-muted-foreground">
              <li className="flex items-start gap-2.5"><Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><span>{pending ? "Your submission is waiting for admin review." : "Review decision has been recorded."}</span></li>
              <li className="flex items-start gap-2.5"><Lock className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><span>Providers cannot approve their own AI agents. Only BAI admins can record approval decisions.</span></li>
            </ul>
          </Card>
        </div>
      </div>
    </div>;
}

export { AgentApprovalPage };
