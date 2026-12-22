'use client';

import { CheckCircle2, Clock, Play, ShieldCheck } from "lucide-react";
import { Button, Modal, ProgressBar, StatusPill } from "../ui/Primitives";
import { useWorkspace } from "../context/WorkspaceContext";
function AgentInspectorModal({
  agent,
  mode,
  onClose
}) {
  const { runAgentTests, toggleAgentStatus, pushToast } = useWorkspace();
  if (!agent) return null;
  return <Modal
    open={Boolean(agent)}
    onClose={onClose}
    title={mode === "testing" ? `Testing \u2014 ${agent.name}` : `Approval Review \u2014 ${agent.name}`}
    subtitle={`${agent.model} \xB7 ${agent.category} \xB7 ${agent.protocol}`}
    maxWidth="max-w-xl"
  >
      {mode === "testing" ? <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-[#f8f9fc] p-3.5">
            <div>
              <p className="text-[12px] font-medium text-muted-foreground">Endpoint</p>
              <p className="mt-0.5 font-mono text-[12px] text-foreground break-all">{agent.endpoint}</p>
            </div>
            <StatusPill status={agent.status} />
          </div>

          <div>
            <p className="mb-2.5 text-[12.5px] font-semibold text-foreground">
              Automated harness checks
            </p>
            <ul className="divide-y divide-border rounded-xl border border-border">
              {agent.testChecks.map((check) => <li key={check.label} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="flex items-center gap-2.5 text-[13px] text-foreground">
                    {check.passed ? <CheckCircle2 className="h-4 w-4 text-success" /> : <Clock className="h-4 w-4 text-warning" />}
                    <span>{check.label}</span>
                  </div>
                  <span className="text-[12px] tabular-nums text-muted-foreground">
                    {check.passed ? `${check.latencyMs}ms` : "Pending"}
                  </span>
                </li>)}
            </ul>
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-[12px] text-muted-foreground">
              Last evaluation: {agent.lastEvaluation}
            </span>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={onClose}>
                Close
              </Button>
              <Button
    onClick={() => {
      runAgentTests(agent.id);
      pushToast(`Harness passed all checks for ${agent.name}`, "success");
    }}
  >
                <Play className="h-3.5 w-3.5" />
                Run suite
              </Button>
            </div>
          </div>
        </div> : <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span
    className="flex h-10 w-10 items-center justify-center rounded-xl text-[13px] font-semibold text-white"
    style={{ backgroundColor: agent.avatarColor }}
  >
                {agent.initials}
              </span>
              <div>
                <p className="text-[14px] font-semibold text-foreground">{agent.name}</p>
                <p className="text-[12px] text-muted-foreground">{agent.provider} · {agent.authMethod}</p>
              </div>
            </div>
            <StatusPill status={agent.status} />
          </div>

          <div className="space-y-3 rounded-xl border border-border p-4">
            {[
    { label: "Compatibility", value: agent.compatibility, color: "var(--primary)" },
    { label: "Performance", value: agent.performance, color: "var(--success)" },
    { label: "Efficiency", value: agent.efficiency, color: "var(--warning)" }
  ].map((row) => <div key={row.label} className="space-y-1">
                <div className="flex items-center justify-between text-[12.5px]">
                  <span className="text-muted-foreground">{row.label}</span>
                  <span className="font-semibold text-foreground tabular-nums">{row.value}%</span>
                </div>
                <ProgressBar value={row.value} color={row.color} />
              </div>)}
          </div>

          <div className="rounded-xl border border-border bg-[#f8f9fc] p-4">
            <p className="flex items-center gap-1.5 text-[12.5px] font-semibold text-foreground">
              <ShieldCheck className="h-4 w-4 text-primary" />
              Reviewer notes
            </p>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">{agent.notes}</p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <span className="text-[12px] text-muted-foreground">
              Price / task: <strong className="text-foreground tabular-nums">${agent.pricePerTask.toFixed(2)}</strong>
            </span>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={onClose}>
                Close
              </Button>
              <Button
    onClick={() => {
      toggleAgentStatus(agent.id);
      pushToast(
        agent.status === "Approved" ? `${agent.name} moved back to review` : `${agent.name} marked Approved`,
        "success"
      );
      onClose();
    }}
  >
                {agent.status === "Approved" ? "Move to Review" : "Approve Agent"}
              </Button>
            </div>
          </div>
        </div>}
    </Modal>;
}
export {
  AgentInspectorModal
};
