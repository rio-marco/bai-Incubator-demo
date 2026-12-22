'use client';

import { useState } from "react";
import { Check, Clock, FileSignature, Lock } from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext";
import { Button, Card, Modal, PageHeader, StatusPill } from "../ui/Primitives";
const APPROVAL_STAGES = [
  { num: 1, title: "Application submitted", desc: "Your submission was received and queued for review.", status: "done", date: "COMPLETED DEC 6, 2026" },
  { num: 2, title: "Technical review", desc: "BAI engineers inspect the integration contract and tool schemas.", status: "done", date: "COMPLETED DEC 6, 2026" },
  { num: 3, title: "Compatibility testing", desc: "Automated suite validates protocol, auth, tools and error handling.", status: "done", date: "COMPLETED DEC 6, 2026" },
  { num: 4, title: "Security assessment", desc: "Data handling, retention and credential management are assessed.", status: "done", date: "COMPLETED DEC 6, 2026" },
  { num: 5, title: "Performance & efficiency evaluation", desc: "Latency, success rate and token efficiency are scored.", status: "done", date: "COMPLETED DEC 6, 2026" },
  { num: 6, title: "Contract & disclosure", desc: "Service agreement, disclosure and waiver must be executed.", status: "done", date: "COMPLETED DEC 6, 2026" },
  { num: 7, title: "Final admin approval", desc: "An administrator approves the agent for the marketplace.", status: "done", date: "COMPLETED DEC 6, 2026" },
  { num: 8, title: "Published in marketplace", desc: "The agent becomes available to clients for matching.", status: "current", date: "IN PROGRESS" }
];
const INITIAL_DOCS = [
  { id: "d1", title: "AI Agent Service Agreement", version: "v4.2", status: "Executed", summary: "Primary commercial terms governing execution, SLA obligations, and 15% marketplace commission." },
  { id: "d2", title: "Service Subscription Agreement", version: "v2.0", status: "Pending", summary: "Defines provider platform listing tiers, renewal cadence, and suspension triggers." },
  { id: "d3", title: "Data Security Disclosure", version: "v1.7", status: "Pending", summary: "Certifies zero data retention beyond task execution and prohibits training on client inputs." },
  { id: "d4", title: "Liability & Responsibility Waiver", version: "v1.4", status: "Pending", summary: "Allocates responsibility for downstream tool execution errors and third-party API outages." },
  { id: "d5", title: "Platform Participation Terms", version: "v2.0", status: "Executed", summary: "General acceptable use, audit log visibility, and independent scoring methodology." }
];
function AgentApprovalPage({
  agentId
}) {
  const { state, pushToast } = useWorkspace();
  const agent = state.agents.find((a) => a.id === agentId) ?? state.agents[0];
  const [docs, setDocs] = useState(INITIAL_DOCS);
  const [reviewDoc, setReviewDoc] = useState(null);
  const pendingCount = docs.filter((d) => d.status === "Pending").length;
  const acceptDoc = (docId) => {
    setDocs((prev) => prev.map((d) => d.id === docId ? { ...d, status: "Executed" } : d));
    const target = docs.find((d) => d.id === docId);
    pushToast(`${target?.title ?? "Document"} signed and recorded`, "success");
    setReviewDoc(null);
  };
  return <div>
      <PageHeader
    eyebrow={`${agent.name.toUpperCase()} \xB7 SUBMITTED JUN 13, 2026`}
    title="Approval & Contract Workflow"
    subtitle="Your agent remains unavailable to clients until every mandatory stage and contract is complete."
    actions={<StatusPill status={agent.status} />}
  />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {
    /* Left 2/3 */
  }
        <div className="space-y-5 xl:col-span-2">
          <Card className="overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-[14px] font-semibold text-foreground">Approval stages</h2>
            </div>
            <ol className="px-5 py-5">
              {APPROVAL_STAGES.map((stage, idx) => {
    const isLast = idx === APPROVAL_STAGES.length - 1;
    return <li key={stage.num} className="relative flex gap-4 pb-6 last:pb-0">
                    {!isLast ? <span
      aria-hidden="true"
      className="absolute left-[11px] top-6 h-[calc(100%-16px)] w-[1.5px] bg-[#ccefd9]"
    /> : null}
                    <span
      className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${stage.status === "done" ? "bg-success text-white" : "bg-accent text-primary ring-1 ring-primary/25"}`}
    >
                      {stage.status === "done" ? <Check className="h-3.5 w-3.5 stroke-[2.5]" /> : stage.num}
                    </span>
                    <div className="min-w-0 pt-0.5">
                      <p className="text-[13.5px] font-semibold text-foreground leading-tight">
                        {stage.title}
                      </p>
                      <p className="mt-1 text-[12.5px] text-muted-foreground">{stage.desc}</p>
                      <p
      className={`mt-1.5 text-[10.5px] font-semibold uppercase tracking-[0.055em] ${stage.status === "done" ? "text-success" : "text-primary"}`}
    >
                        {stage.date}
                      </p>
                    </div>
                  </li>;
  })}
            </ol>
          </Card>

          <Card className="overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-[14px] font-semibold text-foreground">Required documents</h2>
              <p className="mt-0.5 text-[12px] text-muted-foreground">
                Authorised representatives can accept on behalf of the organization
              </p>
            </div>
            <div className="space-y-3 p-5">
              {docs.map((doc) => <div
    key={doc.id}
    className="flex flex-col gap-3 rounded-xl border border-border px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
  >
                  <div>
                    <p className="text-[13px] font-semibold text-foreground">{doc.title}</p>
                    <p className="mt-0.5 text-[12px] text-muted-foreground">{doc.version}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2.5">
                    <StatusPill status={doc.status === "Executed" ? "Approved" : "Pending"} />
                    {doc.status === "Pending" ? <Button variant="outline" size="sm" onClick={() => setReviewDoc(doc)}>
                        Review &amp; accept
                      </Button> : null}
                  </div>
                </div>)}

              {pendingCount > 0 ? <div className="mt-4 rounded-xl border border-[#f6e3b3] bg-[#fef9ec] px-4 py-3.5 text-[12.5px]">
                  <p className="font-semibold text-[#9a630a]">Contract pending signature</p>
                  <p className="mt-1 leading-relaxed text-[#a6731f]">
                    AI Agent Service Agreement v4.2 must be executed before final admin approval. Accepting above records your electronic signature with a timestamp.
                  </p>
                </div> : null}
            </div>
          </Card>
        </div>

        {
    /* Right 1/3 */
  }
        <div className="space-y-4">
          <Card className="p-5">
            <h2 className="text-[14px] font-semibold text-foreground">Status summary</h2>
            <dl className="mt-4 space-y-3 text-[13px]">
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Application</dt>
                <dd className="font-semibold text-foreground tabular-nums">Jun 13, 2026</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Security review</dt>
                <dd><StatusPill status="Completed" /></dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Contract</dt>
                <dd><StatusPill status={pendingCount === 0 ? "Approved" : "Pending"} /></dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Marketplace</dt>
                <dd><StatusPill status="Active" /></dd>
              </div>
            </dl>
          </Card>

          <Card className="p-5">
            <h2 className="text-[14px] font-semibold text-foreground">Reviewer comments</h2>
            <div className="mt-3.5 space-y-3">
              <div className="rounded-xl border border-border bg-[#fbfcfe] p-3.5">
                <p className="text-[12.5px] font-semibold text-foreground">Security assessment</p>
                <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
                  Data retention declaration verified. mTLS enforced on all tool calls.
                </p>
                <p className="mt-2 text-[10.5px] font-medium uppercase tracking-[0.05em] text-muted-foreground">
                  DEC 6, 2026
                </p>
              </div>
              <div className="rounded-xl border border-border bg-[#fbfcfe] p-3.5">
                <p className="text-[12.5px] font-semibold text-foreground">Compatibility testing</p>
                <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
                  Rate-limit responses need a Retry-After header — fix before re-testing.
                </p>
                <p className="mt-2 text-[10.5px] font-medium uppercase tracking-[0.05em] text-muted-foreground">
                  DEC 6, 2026
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="text-[14px] font-semibold text-foreground">While you wait</h2>
            <ul className="mt-3.5 space-y-3 text-[12.5px] text-muted-foreground">
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>Typical review takes 5–7 business days.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <FileSignature className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>Contracts are countersigned within 48 hours of acceptance.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>Your agent cannot receive client tasks until final approval.</span>
              </li>
            </ul>
          </Card>
        </div>
      </div>

      <Modal
    open={Boolean(reviewDoc)}
    onClose={() => setReviewDoc(null)}
    title={reviewDoc ? `${reviewDoc.title} (${reviewDoc.version})` : ""}
    subtitle="Electronic acceptance records signer identity and timestamp."
  >
        {reviewDoc ? <div className="space-y-4">
            <p className="rounded-xl border border-border bg-[#f9fafc] p-4 text-[13px] leading-relaxed text-foreground">
              {reviewDoc.summary}
            </p>
            <p className="text-[12px] text-muted-foreground">
              Signing on behalf of <strong className="text-foreground">{state.settings.organizationName}</strong> as{" "}
              <strong className="text-foreground">{state.sessionUser.name}</strong>.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setReviewDoc(null)}>Cancel</Button>
              <Button onClick={() => acceptDoc(reviewDoc.id)}>Accept &amp; sign</Button>
            </div>
          </div> : null}
      </Modal>
    </div>;
}
export {
  AgentApprovalPage
};
