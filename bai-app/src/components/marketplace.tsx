import Link from "next/link";
import { Check } from "lucide-react";

const agents = [
  {
    initials: "AN",
    color: "#D97757",
    name: "Claude Business Assistant",
    provider: "Anthropic / Claude",
    description: "Financial analysis, multi-source reconciliation and narrative reporting.",
    compat: 98,
    perf: 96,
    effic: 92,
    price: "$1.80",
    time: "~45s",
  },
  {
    initials: "OP",
    color: "#10A37F",
    name: "GPT Operations Agent",
    provider: "OpenAI",
    description: "Multi-step operational workflows across CRM, tickets and communication.",
    compat: 95,
    perf: 94,
    effic: 90,
    price: "$2.10",
    time: "~40s",
  },
  {
    initials: "AL",
    color: "#6D5BF6",
    name: "Qwen Business Agent",
    provider: "Alibaba / Qwen",
    description: "Structured data extraction, classification and validation at low cost.",
    compat: 91,
    perf: 90,
    effic: 94,
    price: "$1.40",
    time: "~55s",
  },
];

export function Marketplace() {
  return (
    <section id="marketplace" className="mx-auto max-w-6xl px-5 py-20">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div className="max-w-xl">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
            AI marketplace
          </p>
          <h2 className="mt-3 text-[28px] font-semibold tracking-tight text-foreground sm:text-[32px]">
            Reviewed agents, scored on what matters
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
            Every agent carries three independent evaluations — compatibility,
            performance and efficiency — so you can compare on evidence rather than
            marketing.
          </p>
        </div>
        <Link
          href="/login"
          className="inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-md border border-input bg-white px-4 py-2 text-[13.5px] font-medium text-foreground shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          Browse all agents
        </Link>
      </div>

      <div className="mt-10 grid gap-5 lg:grid-cols-3">
        {agents.map((agent) => (
          <div
            key={agent.name}
            className="rounded-xl border border-border bg-card p-6 shadow-card"
          >
            <div className="flex items-start justify-between">
              <span
                className="grid h-10 w-10 place-items-center rounded-[10px] text-[13px] font-bold text-white"
                style={{ backgroundColor: agent.color }}
              >
                {agent.initials}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-success/20 bg-success/10 px-2 py-0.5 text-[11px] font-medium text-success">
                <Check className="h-3 w-3" /> Approved
              </span>
            </div>

            <h3 className="mt-5 text-[15.5px] font-semibold tracking-tight text-foreground">
              {agent.name}
            </h3>
            <p className="mt-1 text-[12.5px] text-muted-foreground">{agent.provider}</p>
            <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
              {agent.description}
            </p>

            <div className="mt-5 grid grid-cols-3 gap-2 border-t border-border pt-4">
              <div>
                <div className="text-[10.5px] uppercase tracking-wider text-muted-foreground">
                  Compat.
                </div>
                <div className="mt-1 text-[15px] font-semibold tabular-nums text-foreground">
                  {agent.compat}%
                </div>
              </div>
              <div>
                <div className="text-[10.5px] uppercase tracking-wider text-muted-foreground">
                  Perf.
                </div>
                <div className="mt-1 text-[15px] font-semibold tabular-nums text-foreground">
                  {agent.perf}%
                </div>
              </div>
              <div>
                <div className="text-[10.5px] uppercase tracking-wider text-muted-foreground">
                  Effic.
                </div>
                <div className="mt-1 text-[15px] font-semibold tabular-nums text-foreground">
                  {agent.effic}%
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between text-[12.5px] text-muted-foreground">
              <span>Est. {agent.price} / task</span>
              <span>{agent.time}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
