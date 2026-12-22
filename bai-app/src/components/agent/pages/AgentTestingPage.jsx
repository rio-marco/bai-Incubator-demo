'use client';

import { useState } from "react";
import { AlertTriangle, CheckCircle2, RefreshCw, ShieldCheck } from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext";
import { Button, Card, PageHeader, StatusPill } from "../ui/Primitives";
const INTEGRATION_TESTS = [
  { id: "t1", title: "Endpoint availability", detail: "Responded in 142 ms", status: "Approved" },
  { id: "t2", title: "Authentication validation", detail: "Bearer token accepted; expired token rejected", status: "Approved" },
  { id: "t3", title: "MCP / API protocol compatibility", detail: "MCP 2025-06 handshake complete", status: "Approved" },
  { id: "t4", title: "Tool discovery", detail: "4 tools advertised with schemas", status: "Approved" },
  { id: "t5", title: "Input / output validation", detail: "Schema conformance 100%", status: "Approved" },
  { id: "t6", title: "Error handling", detail: "Rate-limit errors return 429 without retry hint", status: "Under Review" },
  { id: "t7", title: "Latency", detail: "p95 1.8 s under 12 concurrent calls", status: "Approved" },
  { id: "t8", title: "Token usage reporting", detail: "Usage metadata present on every response", status: "Approved" },
  { id: "t9", title: "Security validation", detail: "No unexpected egress; secrets not echoed", status: "Approved" },
  { id: "t10", title: "General-security environment", detail: "Executes inside isolated workspace container", status: "Approved" },
  { id: "t11", title: "Private high-security environment", detail: "mTLS enforced; dedicated network policy applied", status: "Approved" }
];
function AgentTestingPage({
  agentId,
  onNavigate
}) {
  const { state, pushToast } = useWorkspace();
  const agent = state.agents.find((a) => a.id === agentId) ?? state.agents[0];
  const [tests, setTests] = useState(INTEGRATION_TESTS);
  const [lastRun, setLastRun] = useState("Last run just now \xB7 protocol MCP 2025-06");
  const passedCount = tests.filter((t) => t.status === "Approved").length;
  const attentionCount = tests.length - passedCount;
  const rerun = () => {
    setTests(
      (prev) => prev.map(
        (t) => t.id === "t6" ? { ...t, status: "Approved", detail: "Retry-After header verified on HTTP 429" } : t
      )
    );
    setLastRun("Re-run just now \xB7 protocol MCP 2025-06");
    pushToast(`All ${tests.length} automated checks passed for ${agent.name}`, "success");
  };
  return <div>
      <PageHeader
    eyebrow={agent.name.toUpperCase()}
    title="Agent Integration Testing"
    subtitle="Automated checks BAI runs before an agent can be reviewed. A responding endpoint alone is never enough for publication."
    actions={<Button onClick={rerun}>
            <RefreshCw className="h-3.5 w-3.5" />
            Re-run tests
          </Button>}
  />

      {
    /* Exact 3 KPI strip */
  }
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="p-5">
          <p className="text-[11px] font-medium uppercase tracking-[0.055em] text-muted-foreground">
            PASSED
          </p>
          <p className="mt-2.5 text-[24px] font-semibold leading-none text-success tabular-nums">
            {passedCount}/{tests.length}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-[11px] font-medium uppercase tracking-[0.055em] text-muted-foreground">
            NEEDS ATTENTION
          </p>
          <p className="mt-2.5 text-[24px] font-semibold leading-none text-warning tabular-nums">
            {attentionCount}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-[11px] font-medium uppercase tracking-[0.055em] text-muted-foreground">
            MARKETPLACE STATUS
          </p>
          <div className="mt-2.5">
            <StatusPill status={agent.status} />
          </div>
        </Card>
      </div>

      {
    /* Main split */
  }
      <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="overflow-hidden xl:col-span-2">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-[14px] font-semibold text-foreground">Test results</h2>
            <p className="mt-0.5 text-[12px] text-muted-foreground">{lastRun}</p>
          </div>
          <ul className="divide-y divide-border">
            {tests.map((test) => <li
    key={test.id}
    className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-[#fafbfe]"
  >
                <div className="flex min-w-0 items-start gap-3">
                  {test.status === "Approved" ? <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-success" /> : <AlertTriangle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-warning" />}
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-foreground">{test.title}</p>
                    <p className="mt-0.5 text-[12px] text-muted-foreground">{test.detail}</p>
                  </div>
                </div>
                <StatusPill status={test.status} />
              </li>)}
          </ul>
        </Card>

        <div className="space-y-4">
          <Card className="p-5">
            <h2 className="text-[14px] font-semibold text-foreground">Environment compatibility</h2>
            <div className="mt-4 space-y-3 text-[13px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">General security</span>
                <StatusPill status="Approved" />
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Private high-security</span>
                <StatusPill status={agent.privateEnv ? "Approved" : "Under Review"} />
              </div>
            </div>
            <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-[#f3f5fc] p-3.5 text-[12px] leading-relaxed text-[#4f5970]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span>
                Passing tests does not publish the agent. Security review and an executed contract are still required.
              </span>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="text-[14px] font-semibold text-foreground">Fix guidance</h2>
            <div className="mt-3">
              <p className="text-[13px] font-semibold text-foreground">Rate-limit handling</p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
                Return a <code className="rounded bg-secondary px-1 py-0.5 font-mono text-[11.5px]">Retry-After</code> header on 429 responses so BAI can queue and retry executions instead of failing the task.
              </p>
            </div>
            <Button
    variant="outline"
    className="mt-4 w-full"
    onClick={() => {
      pushToast(`Sent fix guidance for ${agent.name} to engineering team`, "success");
      onNavigate("/agent/support-tickets");
    }}
  >
              Send to developers
            </Button>
          </Card>
        </div>
      </div>
    </div>;
}
export {
  AgentTestingPage
};
