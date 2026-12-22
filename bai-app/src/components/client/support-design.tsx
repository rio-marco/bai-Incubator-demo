"use client";

import { useState } from "react";
import {
  BookOpen, ExternalLink, LifeBuoy, MessageSquare,
  ShieldCheck, Trash2, X
} from "lucide-react";

const initialTickets = [
  {
    id: "SUP-304",
    subject: "Google Drive OAuth token renewal frequency",
    category: "Integrations",
    priority: "Normal",
    status: "In Progress",
    updatedAt: "Dec 10, 2026",
  },
  {
    id: "SUP-289",
    subject: "Confirm IP allowlist range for us-east-1 node",
    category: "Security",
    priority: "High",
    status: "Resolved",
    updatedAt: "Nov 24, 2026",
  },
];

const agents = [
  "Claude Business Assistant",
  "NeuralWorks Forecast Agent",
  "Finance Operations Agent",
  "Research Assistant",
];

const guides = [
  {
    title: "Connecting a custom API",
    desc: "Register endpoints, choose auth, and scope which agents may call them.",
    body: "Open Integrations → Add connection → Custom HTTP API. Enter your HTTPS base URL, choose Bearer token, API key, or OAuth 2.0, and specify least-privilege scopes such as 'read invoices'. Assign the connection only to agents that need it. Note: this workspace runs in local demo mode, so endpoint tests validate syntax without sending live external requests.",
  },
  {
    title: "MCP integration guide",
    desc: "Point an agent at an MCP server and approve the tools it may use.",
    body: "Navigate to Integration Settings → MCP servers and add your server endpoint (mcp:// or https://). Define the number of exposed tools and assign an authorized agent. Revoking a server removes tool access from subsequent runs immediately.",
  },
  {
    title: "Token consumption explained",
    desc: "How credits are reserved, consumed and refunded per execution.",
    body: "Each AI task estimates token usage based on prompt length, connected data sources, and the selected agent's rate. Once dispatched, tokens are deducted from Available BAI Credits and recorded in your Allocation Ledger under Credits & Balance. You can set automated warning alerts at 50%, 80%, and 95% in Usage Thresholds.",
  },
  {
    title: "Understanding task reports",
    desc: "Reading citations, confidence notes and the audit trail of a result.",
    body: "Click any task row in Dashboard, Projects, or Task History to open the Task Detail Drawer. You can inspect instructions, token usage, estimated spend, and agent output summaries, then approve completed reviews, retry failed tasks, or delete obsolete entries.",
  },
];

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    "In Progress": "bg-[#eff6ff] text-[#2563eb]",
    Resolved: "bg-[#ecfdf5] text-[#16a26a]",
    Open: "bg-[#fffbeb] text-[#b7791f]",
  };

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-[10.5px] font-semibold ${styles[status] ?? styles.Open}`}>
      {status}
    </span>
  );
}

export default function SupportDesign() {
  const [tickets, setTickets] = useState(initialTickets);
  const [subject, setSubject] = useState("");
  const [agent, setAgent] = useState(agents[0]);
  const [priority, setPriority] = useState("Medium");
  const [details, setDetails] = useState("");
  const [error, setError] = useState("");
  const [activeGuide, setActiveGuide] = useState<(typeof guides)[number] | null>(null);

  const openCount = tickets.filter((ticket) => ticket.status !== "Resolved").length;
  const resolvedCount = tickets.filter((ticket) => ticket.status === "Resolved").length;

  const submitTicket = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!subject.trim()) {
      setError("Enter a brief subject describing the issue.");
      return;
    }

    setTickets((current) => [
      {
        id: `SUP-${305 + current.length}`,
        subject: subject.trim(),
        category: "Technical",
        priority: priority === "Medium" ? "Normal" : priority,
        status: "Open",
        updatedAt: "Dec 21, 2026",
      },
      ...current,
    ]);

    setSubject("");
    setDetails("");
    setPriority("Medium");
    setError("");
  };

  const kpis = [
    { label: "OPEN TICKETS", value: String(openCount), sub: "across your workspace", bar: "#da9620", icon: LifeBuoy, bg: "bg-[#fffbeb]", color: "text-[#da9620]" },
    { label: "FIRST RESPONSE", value: "3h 12m", sub: "average, business hours", bar: "#645cff", icon: MessageSquare, bg: "bg-[#f1f0ff]", color: "text-[#645cff]" },
    { label: "RESOLVED THIS MONTH", value: String(resolvedCount), sub: "technical tickets", bar: "#16a26a", icon: ShieldCheck, bg: "bg-[#ecfdf5]", color: "text-[#16a26a]" },
    { label: "SUPPORT PLAN", value: "Priority", sub: "included with Private Server", bar: "#645cff", icon: BookOpen, bg: "bg-[#f1f0ff]", color: "text-[#645cff]" },
  ];

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#717a8e]">SUPPORT</p>
        <h1 className="mt-1 text-[27px] font-semibold leading-tight tracking-[-0.025em] text-[#161822]">
          Client Support Center
        </h1>
        <p className="mt-1 text-[13.5px] text-[#717a8e]">
          Open a technical ticket about an integrated agent, or read the documentation for your connections.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="rounded-[12px] border border-[#e9ebf1] bg-white p-5">
            <div className="flex items-start justify-between gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#717a8e]">{kpi.label}</p>
              <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${kpi.bg} ${kpi.color}`}>
                <kpi.icon className="h-3.5 w-3.5" />
              </span>
            </div>
            <p className="mt-2.5 text-[24px] font-semibold tracking-[-0.02em] text-[#161822] tabular-nums">{kpi.value}</p>
            <p className="mt-1 text-[12px] text-[#717a8e]">{kpi.sub}</p>
            <div className="mt-3.5 h-[3px] w-full overflow-hidden rounded-full bg-[#f0f2f7]">
              <div className="h-full w-2/5 rounded-full" style={{ backgroundColor: kpi.bar }} />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="overflow-hidden rounded-[12px] border border-[#e9ebf1] bg-white">
          <div className="px-5 py-4">
            <h2 className="text-[14.5px] font-semibold text-[#161822]">Your tickets</h2>
            <p className="mt-0.5 text-[12px] text-[#717a8e]">Every request and its current state</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left">
              <thead>
                <tr className="border-y border-[#e9ebf1] bg-[#f8f9fc] text-[10.5px] font-semibold uppercase tracking-[0.05em] text-[#717a8e]">
                  <th className="px-5 py-2.5">Ticket</th>
                  <th className="px-3 py-2.5">Priority</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5">Updated</th>
                  <th className="px-5 py-2.5 text-right" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0f2f7]">
                {tickets.length === 0 ? (
                  <tr><td colSpan={5} className="px-5 py-10 text-center text-[13px] text-[#717a8e]">No support tickets open.</td></tr>
                ) : tickets.map((ticket) => (
                  <tr key={ticket.id} className="hover:bg-[#fafbfe]">
                    <td className="px-5 py-3.5">
                      <p className="text-[13px] font-semibold text-[#161822]">{ticket.subject}</p>
                      <p className="mt-0.5 font-mono text-[11px] text-[#717a8e]">{ticket.id} · {ticket.category}</p>
                    </td>
                    <td className="px-3 py-3.5 text-[12px] text-[#4e5668]">{ticket.priority}</td>
                    <td className="px-3 py-3.5"><StatusBadge status={ticket.status} /></td>
                    <td className="px-3 py-3.5 text-[12px] text-[#717a8e]">{ticket.updatedAt}</td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-3">
                        {ticket.status === "Resolved" ? (
                          <span className="text-[12px] text-[#717a8e]">Closed</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setTickets((current) => current.map((item) => item.id === ticket.id ? { ...item, status: "Resolved" } : item))}
                            className="cursor-pointer text-[12px] font-medium text-[#645cff] hover:text-[#534be6]"
                          >
                            Mark resolved
                          </button>
                        )}
                        <button
                          type="button"
                          aria-label={`Delete ticket ${ticket.id}`}
                          onClick={() => setTickets((current) => current.filter((item) => item.id !== ticket.id))}
                          className="cursor-pointer text-[#717a8e] hover:text-[#dc4c4c]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <form onSubmit={submitTicket} className="rounded-[12px] border border-[#e9ebf1] bg-white p-5">
          <h2 className="text-[14.5px] font-semibold text-[#161822]">Open a technical ticket</h2>
          <p className="mt-0.5 text-[12px] text-[#717a8e]">Goes straight to the platform engineering queue</p>

          <div className="mt-4 space-y-3.5">
            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#4e5668]">Subject</label>
              <input
                type="text"
                placeholder="Short summary of the issue"
                value={subject}
                onChange={(event) => { setSubject(event.target.value); setError(""); }}
                className="w-full rounded-[8px] border border-[#e9ebf1] bg-white px-3 py-2 text-[12.5px] outline-none focus:border-[#645cff]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#4e5668]">Related agent</label>
              <select
                value={agent}
                onChange={(event) => setAgent(event.target.value)}
                className="w-full rounded-[8px] border border-[#e9ebf1] bg-white px-3 py-2 text-[12.5px] text-[#161822] outline-none focus:border-[#645cff]"
              >
                {agents.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#4e5668]">Priority</label>
              <div className="grid grid-cols-4 gap-1.5">
                {["Low", "Medium", "High", "Critical"].map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setPriority(item)}
                    className={`cursor-pointer rounded-[7px] border py-1.5 text-[11.5px] font-medium transition-colors ${priority === item ? "border-[#cfcaff] bg-[#f1f0ff] text-[#645cff]" : "border-[#e9ebf1] bg-white text-[#4e5668] hover:bg-[#f8f9fc]"}`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#4e5668]">What happened?</label>
              <textarea
                rows={4}
                placeholder="Include the task ID, the expected result and what the agent returned."
                value={details}
                onChange={(event) => setDetails(event.target.value)}
                className="w-full resize-none rounded-[8px] border border-[#e9ebf1] bg-white px-3 py-2 text-[12.5px] outline-none focus:border-[#645cff]"
              />
            </div>

            {error && <p className="text-[12px] font-medium text-[#dc4c4c]">{error}</p>}

            <button type="submit" className="w-full cursor-pointer rounded-[8px] bg-[#645cff] px-4 py-2 text-[12.5px] font-medium text-white hover:bg-[#534be6]">
              Submit ticket
            </button>
          </div>
        </form>
      </div>

      <div className="rounded-[12px] border border-[#e9ebf1] bg-white p-5">
        <h2 className="text-[14.5px] font-semibold text-[#161822]">Documentation</h2>
        <p className="mt-0.5 text-[12px] text-[#717a8e]">Setup guides for your integrations</p>
        <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {guides.map((guide) => (
            <button
              key={guide.title}
              type="button"
              onClick={() => setActiveGuide(guide)}
              className="flex cursor-pointer items-start justify-between gap-3 rounded-[10px] border border-[#e9ebf1] p-4 text-left transition-colors hover:border-[#cfcaff] hover:bg-[#f8f7ff]"
            >
              <div>
                <p className="text-[13px] font-semibold text-[#161822]">{guide.title}</p>
                <p className="mt-1 text-[12px] text-[#717a8e]">{guide.desc}</p>
              </div>
              <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#717a8e]" />
            </button>
          ))}
        </div>
      </div>

      {activeGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setActiveGuide(null)}>
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-lg rounded-xl border border-[#e9ebf1] bg-white p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-[16px] font-semibold text-[#161822]">{activeGuide.title}</h2>
                <p className="mt-1 text-[12px] text-[#717a8e]">{activeGuide.desc}</p>
              </div>
              <button type="button" aria-label="Close guide" onClick={() => setActiveGuide(null)} className="cursor-pointer text-[#717a8e] hover:text-[#161822]">
                <X size={18} />
              </button>
            </div>
            <p className="mt-5 text-[13.5px] leading-relaxed text-[#4e5668]">{activeGuide.body}</p>
            <div className="mt-5 flex justify-end">
              <button type="button" onClick={() => setActiveGuide(null)} className="h-9 cursor-pointer rounded-lg bg-[#645cff] px-4 text-[12.5px] font-semibold text-white hover:bg-[#534be6]">
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
