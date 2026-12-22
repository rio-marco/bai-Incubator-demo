'use client';

import {
  ArrowUpRight,
  CheckCircle2,
  ClipboardCheck,
  Rocket,
  Store,
  Upload
} from "lucide-react";
import { SUBMISSION_READINESS_CHECKS } from "../data/seedData";
import { useWorkspace } from "../context/WorkspaceContext";
import { calculateAgentSummary } from "../lib/workspaceRules";
import { Button, Card, KpiCard, PageHeader, ProgressBar, StatusPill } from "../ui/Primitives";
function DeveloperHubPage({ onNavigate }) {
  const { state } = useWorkspace();
  const summary = calculateAgentSummary(state.agents);
  return <div>
      <PageHeader
    eyebrow="DEVELOPER HUB"
    title="Publish and manage your AI agents"
    subtitle="Upload an agent, follow its review status and watch how it performs in the marketplace — all from one place."
    actions={<>
            <Button variant="outline" onClick={() => onNavigate("/agent/developer-analytics")}>
              Analytics
            </Button>
            <Button onClick={() => onNavigate("/agent/submit-agent")}>
              <Upload className="h-3.5 w-3.5" />
              Submit new agent
            </Button>
          </>}
  />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
    label="AGENTS PUBLISHED"
    value={String(summary.approved)}
    helper={`${summary.total} total registrations`}
    icon={<Store className="h-3.5 w-3.5" />}
    iconTone="success"
    progress={40}
    barColor="var(--success)"
  />
        <KpiCard
    label="IN REVIEW"
    value={String(summary.underReview)}
    helper="average 4 business days"
    icon={<ClipboardCheck className="h-3.5 w-3.5" />}
    iconTone="warning"
    progress={34}
    barColor="var(--warning)"
  />
        <KpiCard
    label="AVERAGE PERFORMANCE"
    value="95/100"
    helper="across live agents"
    icon={<Rocket className="h-3.5 w-3.5" />}
    iconTone="primary"
    progress={38}
    barColor="var(--primary)"
  />
        <KpiCard
    label="APPROVAL RATE"
    value="100%"
    helper="last 12 submissions"
    icon={<CheckCircle2 className="h-3.5 w-3.5" />}
    iconTone="success"
    progress={38}
    barColor="var(--success)"
  />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-3">
        {
    /* Left 2/3: Your agents table */
  }
        <Card className="overflow-hidden xl:col-span-2">
          <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
            <div>
              <h2 className="text-[14px] font-semibold text-foreground">Your agents</h2>
              <p className="mt-0.5 text-[12px] text-muted-foreground">
                Approval status, evaluation scores and last review date
              </p>
            </div>
            <button
    type="button"
    onClick={() => onNavigate("/agent/agents")}
    className="inline-flex items-center gap-1 text-[12.5px] font-medium text-primary hover:underline whitespace-nowrap"
  >
              Manage
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="overflow-x-auto thin-scroll">
            <table className="w-full min-w-[660px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border bg-[#f9fafc]">
                  <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Agent</th>
                  <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Category</th>
                  <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Approval</th>
                  <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">C / P / E</th>
                  <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Last Evaluation</th>
                  <th aria-label="Actions" className="px-5 py-3 text-right text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {state.agents.map((agent) => <tr key={agent.id} className="hover:bg-[#fafbfe]">
                    <td className="px-5 py-3.5">
                      <p className="text-[13px] font-semibold text-foreground leading-snug">{agent.name}</p>
                      <p className="font-mono text-[11.5px] text-muted-foreground">{agent.model}</p>
                    </td>
                    <td className="px-3 py-3.5 text-[12.5px] text-muted-foreground">{agent.category}</td>
                    <td className="px-3 py-3.5">
                      <StatusPill status={agent.status} />
                    </td>
                    <td className="px-3 py-3.5 text-[12.5px] font-medium text-foreground tabular-nums whitespace-nowrap">
                      {agent.compatibility} / {agent.performance} / {agent.efficiency}
                    </td>
                    <td className="px-3 py-3.5 text-[12.5px] text-muted-foreground tabular-nums whitespace-nowrap">
                      {agent.lastEvaluationShort}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <button
    type="button"
    onClick={() => onNavigate(`/agent/agents/${agent.id}/testing`)}
    className="mr-3 text-[12.5px] font-medium text-primary hover:underline"
  >
                        Test
                      </button>
                      <button
    type="button"
    onClick={() => onNavigate(`/agent/agents/${agent.id}/approval`)}
    className="text-[12.5px] font-medium text-[#3b4252] hover:text-foreground hover:underline"
  >
                        Approval
                      </button>
                    </td>
                  </tr>)}
              </tbody>
            </table>
          </div>
        </Card>

        {
    /* Right 1/3: Submission readiness + Performance snapshot */
  }
        <div className="space-y-4">
          <Card className="overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-[14px] font-semibold text-foreground">Submission readiness</h2>
              <p className="mt-0.5 text-[12px] text-muted-foreground">
                Checks the review team runs first
              </p>
            </div>
            <div className="p-5">
              <ul className="space-y-3">
                {SUBMISSION_READINESS_CHECKS.map((item) => <li key={item} className="flex items-start gap-2.5 text-[12.5px] leading-snug text-[#3b4252]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    <span>{item}</span>
                  </li>)}
              </ul>
              <Button className="mt-5 w-full" onClick={() => onNavigate("/agent/submit-agent")}>
                Start a submission
              </Button>
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-[14px] font-semibold text-foreground">Performance snapshot</h2>
              <p className="mt-0.5 text-[12px] text-muted-foreground">Live agents</p>
            </div>
            <div className="space-y-3.5 p-5">
              {state.agents.filter((a) => a.status === "Approved").slice(0, 3).map((a) => <div key={a.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-[12.5px]">
                      <span className="font-medium text-foreground">{a.name}</span>
                      <span className="font-semibold text-foreground tabular-nums">{a.performance}%</span>
                    </div>
                    <ProgressBar value={a.performance} color="var(--success)" />
                  </div>)}
            </div>
          </Card>
        </div>
      </div>
    </div>;
}
export {
  DeveloperHubPage
};
