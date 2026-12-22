'use client';

import { Plus } from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext";
import { Button, Card, PageHeader, ProgressBar, StatusPill } from "../ui/Primitives";
function MyAgentsPage({ onNavigate }) {
  const { state } = useWorkspace();
  return <div>
      <PageHeader
    eyebrow="WORKSPACE"
    title="My Agents"
    subtitle="Every agent your organization has registered, with its review state and evaluation scores."
    actions={<Button onClick={() => onNavigate("/agent/agents/new")}>
            <Plus className="h-3.5 w-3.5" />
            Register agent
          </Button>}
  />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {state.agents.map((agent) => <Card key={agent.id} className="flex flex-col p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-start gap-3">
                <span
    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[12px] font-bold text-white"
    style={{ backgroundColor: agent.avatarColor }}
  >
                  {agent.initials}
                </span>
                <div className="min-w-0">
                  <h2 className="text-[14px] font-semibold leading-snug text-foreground">
                    {agent.name}
                  </h2>
                  <p className="mt-0.5 font-mono text-[11.5px] text-muted-foreground">{agent.model}</p>
                </div>
              </div>
              <StatusPill status={agent.status} />
            </div>

            <p className="mt-3.5 line-clamp-3 text-[12.5px] leading-relaxed text-muted-foreground">
              {agent.description}
            </p>

            <div className="mt-4 space-y-3 border-t border-border pt-4">
              {[
    { label: "Compatibility", value: agent.compatibility, color: "var(--primary)" },
    { label: "Performance", value: agent.performance, color: "var(--success)" },
    { label: "Efficiency", value: agent.efficiency, color: "var(--warning)" }
  ].map((m) => <div key={m.label} className="space-y-1">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="text-muted-foreground">{m.label}</span>
                    <span className="font-semibold text-foreground tabular-nums">{m.value}%</span>
                  </div>
                  <ProgressBar value={m.value} color={m.color} />
                </div>)}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-border pt-4 text-[12px]">
              <div>
                <p className="text-muted-foreground">Price / task</p>
                <p className="mt-0.5 font-semibold text-foreground tabular-nums">
                  ${agent.pricePerTask.toFixed(2)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-muted-foreground">Last evaluation</p>
                <p className="mt-0.5 font-semibold text-foreground tabular-nums">
                  {agent.lastEvaluationShort}
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Button
    variant="outline"
    onClick={() => onNavigate(`/agent/agents/${agent.id}/testing`)}
  >
                Testing
              </Button>
              <Button onClick={() => onNavigate(`/agent/agents/${agent.id}/approval`)}>
                Approval
              </Button>
            </div>
          </Card>)}
      </div>

      <Card className="mt-5 overflow-hidden">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-[14px] font-semibold text-foreground">Marketplace visibility</h2>
          <p className="mt-0.5 text-[12px] text-muted-foreground">
            What clients see when they match your agents
          </p>
        </div>
        <ul className="space-y-2.5 px-5 py-4 text-[13px] text-muted-foreground">
          <li>• Only approved agents appear in client matching. Suspended agents are removed immediately.</li>
          <li>• All three scores are published alongside pricing and estimated execution time.</li>
          <li>• Agents certified for private environments are offered for high-security tasks.</li>
        </ul>
      </Card>
    </div>;
}
export {
  MyAgentsPage
};
