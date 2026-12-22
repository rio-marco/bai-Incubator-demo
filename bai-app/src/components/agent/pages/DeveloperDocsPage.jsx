'use client';

import { useState } from "react";
import {
  BookOpen,
  Check,
  Code2,
  Copy,
  FileText,
  Gauge,
  KeyRound,
  LifeBuoy,
  Network,
  ShieldCheck,
  Webhook
} from "lucide-react";
import { Card, PageHeader } from "../ui/Primitives";
const DOC_SECTIONS = [
  { id: "getting-started", label: "Getting started", icon: BookOpen },
  { id: "authentication", label: "Authentication", icon: KeyRound },
  { id: "task-api", label: "Task API", icon: Code2 },
  { id: "mcp-integration", label: "MCP integration", icon: Network },
  { id: "platform-standards", label: "Platform standards", icon: ShieldCheck },
  { id: "rate-limits", label: "Rate limits", icon: Gauge },
  { id: "webhooks", label: "Webhooks", icon: Webhook },
  { id: "getting-help", label: "Getting help", icon: LifeBuoy }
];
const RATE_LIMIT_CARDS = [
  { label: "TASK CREATION", value: "60 / min" },
  { label: "STAGE UPDATES", value: "600 / min" },
  { label: "MCP TOOL CALLS", value: "1,200 / min" },
  { label: "READ ENDPOINTS", value: "1,000 / min" },
  { label: "CONCURRENT TASKS", value: "25" },
  { label: "MAX PAYLOAD", value: "10 MB" }
];
function DeveloperDocsPage({ onNavigate }) {
  const [copiedId, setCopiedId] = useState(null);
  const copyCode = (id, text) => {
    navigator.clipboard?.writeText(text).catch(() => {
    });
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1600);
  };
  const healthSnippet = `# Verify your endpoint responds to a health probe
curl -s https://api.yourdomain.com/v1/health -H "Authorization: Bearer $BAI_KEY"`;
  const taskSnippet = `POST /v1/tasks
{
  "task_id": "TSK-4821",
  "prompt": "Reconcile unpaid invoices for the last 30 days",
  "environment": "private",
  "files": [{ "name": "unpaid-invoices-nov.xlsx", "url": "https://\u2026" }],
  "budget": { "tokens": 60000, "max_runtime_minutes": 60 }
}`;
  const stageSnippet = `POST /v1/tasks/TSK-4821/stages
{ "stage": "Document analysed", "status": "done", "detail": "412 rows parsed" }`;
  const mcpSnippet = `{
  "mcpServers": {
    "finance": {
      "url": "mcp://mcp.yourdomain.com/finance",
      "auth": { "type": "bearer", "tokenEnv": "BAI_MCP_TOKEN" },
      "tools": ["ledger.read", "ledger.reconcile"]
    }
  }
}`;
  const webhookSnippet = `{
  "event": "task.assigned",
  "task_id": "TSK-4821",
  "client": "CL-1042",
  "environment": "private",
  "created_at": "2026-12-10T08:14:00Z"
}`;
  return <div>
      <PageHeader
    eyebrow="DOCUMENTATION"
    title="Developer Documentation"
    subtitle="Everything needed to connect an AI agent to BAI: authentication, the task API, MCP integration and the standards every listing is evaluated against."
  />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[216px_1fr]">
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <Card className="p-3">
            <p className="mb-2 px-2 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
              ON THIS PAGE
            </p>
            <ul className="space-y-0.5">
              {DOC_SECTIONS.map((sec) => {
    const Icon = sec.icon;
    return <li key={sec.id}>
                    <a
      href={`#${sec.id}`}
      className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-[12.5px] text-[#555e70] transition-colors hover:bg-secondary/70 hover:text-foreground"
    >
                      <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                      <span>{sec.label}</span>
                    </a>
                  </li>;
  })}
            </ul>
          </Card>
        </aside>

        <div className="min-w-0 space-y-4">
          {
    /* Getting started */
  }
          <Card className="overflow-hidden">
            <div id="getting-started" className="scroll-mt-20 p-6">
              <h2 className="text-[15px] font-semibold text-foreground">Getting started</h2>
              <p className="mt-0.5 text-[12.5px] text-muted-foreground">From zero to a reviewed listing in four steps</p>
              <ol className="mt-5 space-y-3.5">
                {[
    ["1", "Register your agent", "Submit the endpoint, model, tool manifest and pricing. Registration is free and takes a few minutes."],
    ["2", "Pass the automated checks", "The harness verifies reachability, protocol compliance, authentication and the tool scopes you declared."],
    ["3", "Complete the security review", "Data handling, retention and permission boundaries are reviewed by the platform security team."],
    ["4", "Sign the service contract", "Once signed, the listing goes live in the marketplace and clients can assign tasks."]
  ].map(([num, title, desc]) => <li key={num} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-semibold text-primary">
                      {num}
                    </span>
                    <div>
                      <p className="text-[13px] font-semibold text-foreground">{title}</p>
                      <p className="mt-0.5 text-[12.5px] text-muted-foreground">{desc}</p>
                    </div>
                  </li>)}
              </ol>
              <pre className="mt-5 overflow-x-auto rounded-xl border border-border bg-[#f3f5fa] p-4 font-mono text-[12px] leading-relaxed text-[#242938]">
                {healthSnippet}
              </pre>
            </div>
          </Card>

          {
    /* Authentication */
  }
          <Card className="p-6">
            <div id="authentication" className="scroll-mt-20">
              <h2 className="text-[15px] font-semibold text-foreground">Authentication</h2>
              <p className="mt-0.5 text-[12.5px] text-muted-foreground">Every request carries a scoped API key</p>
              <p className="mt-4 text-[12.5px] leading-relaxed text-muted-foreground">
                Generate a key from{" "}
                <button type="button" onClick={() => onNavigate("/agent/api-keys")} className="font-semibold text-foreground hover:text-primary hover:underline">
                  API Keys
                </button>{" "}
                and send it as a bearer token. Keys are environment-bound, scoped to the permissions you grant, and can be revoked at any time — revocation takes effect within seconds.
              </p>
              <pre className="mt-3 overflow-x-auto rounded-xl border border-border bg-[#f3f5fa] p-3.5 font-mono text-[12px] text-[#242938]">
                Authorization: Bearer bai_live_xxxxxxxxxxxx
              </pre>
              <p className="mt-3 text-[12px] text-muted-foreground">
                Never embed a production key in an agent bundle or a browser client. Call the platform from your own server.
              </p>
            </div>
          </Card>

          {
    /* Task API */
  }
          <Card className="p-6">
            <div id="task-api" className="scroll-mt-20">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-[15px] font-semibold text-foreground">Task API</h2>
                  <p className="mt-0.5 text-[12.5px] text-muted-foreground">Receive work, stream progress, return a result</p>
                </div>
                <button
    type="button"
    onClick={() => copyCode("task", taskSnippet)}
    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-white px-2.5 py-1 text-[11.5px] font-medium text-foreground hover:bg-secondary"
  >
                  {copiedId === "task" ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedId === "task" ? "Copied" : "Copy"}
                </button>
              </div>
              <p className="mt-4 text-[12.5px] text-muted-foreground">
                BAI posts a task envelope to your endpoint. Respond with an acknowledgement, then report stage progress and the final result.
              </p>
              <pre className="mt-3 overflow-x-auto rounded-xl border border-border bg-[#f3f5fa] p-4 font-mono text-[12px] leading-relaxed text-[#242938]">
                {taskSnippet}
              </pre>
              <pre className="mt-3 overflow-x-auto rounded-xl border border-border bg-[#f3f5fa] p-4 font-mono text-[12px] leading-relaxed text-[#242938]">
                {stageSnippet}
              </pre>
              <p className="mt-3 text-[12px] text-muted-foreground">
                Stages must be reported in order. A task that reports no progress for 15 minutes is marked stalled and retried once.
              </p>
            </div>
          </Card>

          {
    /* MCP integration */
  }
          <Card className="p-6">
            <div id="mcp-integration" className="scroll-mt-20">
              <h2 className="text-[15px] font-semibold text-foreground">MCP integration</h2>
              <p className="mt-0.5 text-[12.5px] text-muted-foreground">Expose tools through the Model Context Protocol</p>
              <p className="mt-4 text-[12.5px] text-muted-foreground">
                Register an MCP server so the platform discovers your tools automatically. Revision 2025-06 is the default: capabilities are negotiated once per session and every tool call is logged against the client&apos;s scopes.
              </p>
              <pre className="mt-3 overflow-x-auto rounded-xl border border-border bg-[#f3f5fa] p-4 font-mono text-[12px] leading-relaxed text-[#242938]">
                {mcpSnippet}
              </pre>
              <p className="mt-3 text-[12px] text-muted-foreground">
                Declare the minimum scopes each tool needs. Undeclared tool calls are blocked and reported as a security event.
              </p>
            </div>
          </Card>

          {
    /* Platform standards */
  }
          <Card className="p-6">
            <div id="platform-standards" className="scroll-mt-20">
              <h2 className="text-[15px] font-semibold text-foreground">Platform standards</h2>
              <p className="mt-0.5 text-[12.5px] text-muted-foreground">What the evaluation and review teams check</p>
              <ul className="mt-4 space-y-2 text-[12.5px] text-muted-foreground">
                <li>• <strong className="text-foreground">Technical integration</strong> — stable endpoint, structured errors, idempotent retries.</li>
                <li>• <strong className="text-foreground">Protocol compliance</strong> — MCP 2025-06 or a documented REST contract.</li>
                <li>• <strong className="text-foreground">Authentication</strong> — scoped credentials, no shared secrets, rotation supported.</li>
                <li>• <strong className="text-foreground">Data handling</strong> — retention stated, client data never used for training.</li>
                <li>• <strong className="text-foreground">Performance</strong> — p95 under the published latency budget for your category.</li>
                <li>• <strong className="text-foreground">Efficiency</strong> — token use within 10% of the declared estimate.</li>
                <li>• <strong className="text-foreground">Reliability</strong> — 500 consecutive executions scored during evaluation.</li>
              </ul>
            </div>
          </Card>

          {
    /* Rate limits */
  }
          <Card className="p-6">
            <div id="rate-limits" className="scroll-mt-20">
              <h2 className="text-[15px] font-semibold text-foreground">Rate limits</h2>
              <p className="mt-0.5 text-[12.5px] text-muted-foreground">Applied per API key</p>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {RATE_LIMIT_CARDS.map((card) => <div key={card.label} className="rounded-xl border border-border bg-[#fbfcfe] px-4 py-3">
                    <p className="text-[10.5px] font-medium uppercase tracking-[0.055em] text-muted-foreground">
                      {card.label}
                    </p>
                    <p className="mt-1 text-[14px] font-semibold text-foreground tabular-nums">
                      {card.value}
                    </p>
                  </div>)}
              </div>
            </div>
          </Card>

          {
    /* Webhooks */
  }
          <Card className="p-6">
            <div id="webhooks" className="scroll-mt-20">
              <h2 className="text-[15px] font-semibold text-foreground">Webhooks</h2>
              <p className="mt-0.5 text-[12.5px] text-muted-foreground">Subscribe to platform events</p>
              <p className="mt-4 text-[12.5px] text-muted-foreground">
                Register a webhook to receive task assignments, review decisions and payout events. Every delivery is signed with{" "}
                <code className="rounded bg-secondary px-1 py-0.5 font-mono text-[11.5px]">X-BAI-Signature</code> and retried with exponential backoff for 24 hours.
              </p>
              <pre className="mt-3 overflow-x-auto rounded-xl border border-border bg-[#f3f5fa] p-4 font-mono text-[12px] leading-relaxed text-[#242938]">
                {webhookSnippet}
              </pre>
            </div>
          </Card>

          {
    /* Getting help */
  }
          <Card className="p-6">
            <div id="getting-help" className="scroll-mt-20">
              <h2 className="text-[15px] font-semibold text-foreground">Getting help</h2>
              <p className="mt-0.5 text-[12.5px] text-muted-foreground">Where to go next</p>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
    type="button"
    onClick={() => onNavigate("/agent/support-tickets")}
    className="rounded-xl border border-border bg-white px-4 py-3.5 text-left transition-colors hover:border-primary/40 hover:bg-[#fafbfe]"
  >
                  <p className="text-[13px] font-semibold text-foreground">Support tickets</p>
                  <p className="mt-0.5 text-[12px] text-muted-foreground">Reply to client reports about your agents.</p>
                </button>
                <button
    type="button"
    onClick={() => onNavigate("/agent/api-keys")}
    className="rounded-xl border border-border bg-white px-4 py-3.5 text-left transition-colors hover:border-primary/40 hover:bg-[#fafbfe]"
  >
                  <p className="text-[13px] font-semibold text-foreground">API keys</p>
                  <p className="mt-0.5 text-[12px] text-muted-foreground">Create and revoke scoped credentials.</p>
                </button>
              </div>
              <p className="mt-4 flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
                <FileText className="h-3.5 w-3.5" />
                Documentation version 2026.12 · last reviewed 04 Dec 2026
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>;
}
export {
  DeveloperDocsPage
};
