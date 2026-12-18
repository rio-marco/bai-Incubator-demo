import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

const stats = [
  { value: "1,250", label: "Client organizations" },
  { value: "86", label: "Registered agents" },
  { value: "18,450", label: "Tasks executed" },
  { value: "99.98%", label: "Platform uptime" },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-white via-[#FAFAFF] to-[#F7F8FC]">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(99,91,255,0.16),transparent_65%)]" />
      <div className="relative mx-auto max-w-6xl px-5 pb-20 pt-20 sm:pt-28">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-3 py-1.5 text-[12px] font-medium text-muted-foreground shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            Enterprise AI agent marketplace &amp; orchestration
          </span>

          <h1 className="mt-7 text-[40px] font-bold leading-[1.06] tracking-[-0.03em] text-foreground sm:text-[62px]">
            One Platform.
            <br />
            Multiple AI Agents.
            <br />
            <span className="bg-gradient-to-r from-[#635BFF] via-[#7C6BFF] to-[#4F46E5] bg-clip-text text-transparent">
              Limitless Possibilities.
            </span>
          </h1>

          <p className="mx-auto mt-7 max-w-2xl text-[16.5px] leading-relaxed text-muted-foreground">
            Connect your business systems, discover compatible AI agents, choose your
            security environment, and execute intelligent workflows through one
            centralized platform.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/client/register"
              className="inline-flex h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-md bg-primary px-6 text-[14px] font-medium text-primary-foreground shadow-[0_8px_24px_rgba(99,91,255,0.28)] transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring sm:w-auto"
            >
              Get Started <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-md border border-input bg-white px-6 text-[14px] font-medium text-foreground shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring sm:w-auto"
            >
              Explore AI Marketplace
            </Link>
          </div>

          <div className="mt-14 grid grid-cols-2 gap-y-6 border-t border-border pt-8 sm:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label}>
                <div className="text-[22px] font-semibold tracking-tight text-foreground">
                  {stat.value}
                </div>
                <div className="mt-1 text-[12px] uppercase tracking-wider text-muted-foreground">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
