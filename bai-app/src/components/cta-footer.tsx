import Link from "next/link";

const footerCols = [
  {
    title: "Platform",
    links: [
      { label: "AI Marketplace", href: "/client/register" },
      { label: "Agent Registration", href: "/agent/register" },
      { label: "Security Environments", href: "/login" },
      { label: "Pricing", href: "/client/register" },
    ],
  },
  {
    title: "Portals",
    links: [
      { label: "Admin Portal", href: "/admin/login" },
      { label: "Client Portal", href: "/client/login" },
      { label: "AI Agent Portal", href: "/agent/login" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Sign In", href: "/login" },
      { label: "Register as Client", href: "/client/register" },
      { label: "Register an Agent", href: "/agent/register" },
      { label: "Forgot Password", href: "/forgot-password" },
    ],
  },
];

export function CtaFooter() {
  return (
    <>
      <section className="px-5 pb-20">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-2xl border border-[#2B2F55] bg-[#0E1020] px-8 py-14 text-center sm:px-14">
          <div className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-[#635BFF]/40 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-[#16A36A]/25 blur-3xl" />
          <div className="relative">
            <h2 className="mx-auto max-w-2xl text-[28px] font-semibold tracking-tight text-white sm:text-[34px]">
              Put your business systems to work with the right AI agent.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[14.5px] leading-relaxed text-white/65">
              Explore the marketplace as a client, publish your agent as a provider, or
              sign in to the admin command center.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/client/register"
                className="inline-flex h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-md bg-white px-6 text-[14px] font-medium text-[#0E1020] shadow transition-colors hover:bg-white/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring sm:w-auto"
              >
                Get Started
              </Link>
              <Link
                href="/agent/register"
                className="inline-flex h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-md border border-white/25 bg-transparent px-6 text-[14px] font-medium text-white shadow-sm transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring sm:w-auto"
              >
                Register an Agent
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-border bg-white">
        <div className="mx-auto max-w-6xl px-5 py-14">
          <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
            <div>
              <Link href="/" className="group flex items-center gap-2.5">
                <span className="relative grid h-9 w-9 place-items-center overflow-hidden rounded-[10px] bg-primary text-[13px] font-extrabold tracking-tight text-primary-foreground shadow-sm">
                  BAI
                  <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-white/25" />
                </span>
                <span className="text-[15px] font-semibold tracking-tight text-foreground">
                  BAI Incubator
                </span>
              </Link>
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
                The centralized marketplace and orchestration layer for enterprise AI
                agents, language models and business systems.
              </p>
              <p className="mt-5 text-[11px] uppercase tracking-wider text-muted-foreground/70">
                Demo environment · simulated data
              </p>
            </div>

            {footerCols.map((col) => (
              <div key={col.title}>
                <h4 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {col.title}
                </h4>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-[13.5px] text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 text-[12.5px] text-muted-foreground sm:flex-row sm:items-center">
            <span>© 2026 BAI Incubator. All rights reserved.</span>
            <span className="flex gap-5">
              <span>Terms</span>
              <span>Privacy</span>
              <span>Data Processing</span>
              <span>Status</span>
            </span>
          </div>
        </div>
      </footer>
    </>
  );
}
