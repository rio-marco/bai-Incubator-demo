import Link from "next/link";
import { ArrowRight, Building2, Bot, ShieldCheck } from "lucide-react";

const portals = [
  {
    eyebrow: "For Businesses",
    title: "Connect your systems and let AI agents handle your workflows.",
    description:
      "Bring QuickBooks, HubSpot, Google Drive or your own internal API. Describe the outcome you need — BAI matches you with compatible, reviewed agents.",
    cta: "Start as a Client",
    href: "/register/client",
    icon: Building2,
    gradient: "from-[#635BFF]/[0.12]",
    iconColor: "text-primary",
  },
  {
    eyebrow: "For AI Developers",
    title: "Bring your AI agents to a marketplace built for intelligent business execution.",
    description:
      "Register through MCP or a custom API, pass technical and security review, and get paid per execution with transparent token accounting.",
    cta: "Register Your AI Agent",
    href: "/register/agent",
    icon: Bot,
    gradient: "from-[#16A36A]/[0.12]",
    iconColor: "text-[#16A36A]",
  },
  {
    eyebrow: "For Platform Administrators",
    title: "Manage the BAI ecosystem, infrastructure, security, agents, and transactions.",
    description:
      "One command center for agent approval, token inventory, connector governance, private server provisioning and the platform ledger.",
    cta: "Admin Login",
    href: "/admin/login",
    icon: ShieldCheck,
    gradient: "from-[#D99520]/[0.12]",
    iconColor: "text-[#D97706]",
  },
];

export function Portals() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20">
      <div className="mb-10 max-w-2xl">
        <h2 className="text-[28px] font-semibold tracking-tight text-foreground sm:text-[32px]">
          Three portals. One ecosystem.
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
          Businesses buy outcomes, developers distribute agents, and platform operators
          govern the whole marketplace — on the same shared record of tasks, tokens and
          contracts.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {portals.map((portal) => {
          const Icon = portal.icon;
          return (
            <div
              key={portal.eyebrow}
              className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card p-7 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-float"
            >
              <div className={`pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b ${portal.gradient} to-transparent`} />
              <div className="relative">
                <span className="grid h-10 w-10 place-items-center rounded-[10px] border border-border bg-white shadow-sm">
                  <Icon className={`h-[18px] w-[18px] ${portal.iconColor}`} />
                </span>
                <p className="mt-6 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {portal.eyebrow}
                </p>
                <h3 className="mt-2.5 text-[17px] font-semibold leading-snug tracking-tight text-foreground">
                  {portal.title}
                </h3>
                <p className="mt-3 text-[13.5px] leading-relaxed text-muted-foreground">
                  {portal.description}
                </p>
              </div>
              <div className="relative mt-7 pt-1">
                <Link
                  href={portal.href}
                  className="-ml-3 inline-flex h-9 items-center justify-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-[13.5px] font-medium text-primary transition-colors hover:bg-primary/[0.08] hover:text-primary focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  {portal.cta}
                  <ArrowRight className="ml-1.5 h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
