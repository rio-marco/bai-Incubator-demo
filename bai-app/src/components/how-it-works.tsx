import { Plug, FileText, Workflow, Zap } from "lucide-react";

const steps = [
  {
    num: "01",
    title: "Connect",
    description:
      "Link a business system over OAuth, MCP or API — or upload files if you prefer not to grant direct access.",
    icon: Plug,
  },
  {
    num: "02",
    title: "Describe",
    description:
      "Write the outcome in plain language. BAI analyses required tools, permissions, complexity and security needs.",
    icon: FileText,
  },
  {
    num: "03",
    title: "Match",
    description:
      "Only approved, compatible agents are recommended — ranked on compatibility, performance, efficiency and price.",
    icon: Workflow,
  },
  {
    num: "04",
    title: "Execute",
    description:
      "Choose your execution environment, accept the disclosures, pay, and receive a reviewed report with full usage accounting.",
    icon: Zap,
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="border-y border-border bg-white">
      <div className="mx-auto max-w-6xl px-5 py-20" id="platform">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
              The platform
            </p>
            <h2 className="mt-3 text-[28px] font-semibold tracking-tight text-foreground sm:text-[32px]">
              From a business request to a delivered result
            </h2>
          </div>
          <p className="max-w-sm text-[14px] leading-relaxed text-muted-foreground">
            Every step is explicit, permissioned and recorded — nothing runs on trust
            alone.
          </p>
        </div>

        <div className="mt-12 grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.num} className="bg-card p-7">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold tracking-wider text-muted-foreground">
                    {step.num}
                  </span>
                  <Icon className="h-4 w-4 text-primary" />
                </div>
                <h3 className="mt-6 text-[15.5px] font-semibold tracking-tight text-foreground">
                  {step.title}
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
