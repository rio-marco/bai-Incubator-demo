import Link from "next/link";
import { Check, ShieldCheck } from "lucide-react";

type Stat = { value: string; label: string };

export function AuthShell({
  children,
  eyebrow = "Enterprise AI orchestration",
  heading = "One platform for agents, models and the business systems they act on.",
  bullets = [
    "Reviewed agents with three independent scores",
    "Separate ledgers for credits, cash and provider cost",
    "General and private high-security execution",
  ],
  stats = [
    { value: "1,250", label: "Clients" },
    { value: "52", label: "Approved agents" },
    { value: "18,450", label: "Tasks run" },
  ],
}: {
  children: React.ReactNode;
  eyebrow?: string;
  heading?: string;
  bullets?: string[];
  stats?: Stat[];
}) {
  return (
    <div className="flex min-h-screen bg-background">
      <div className="flex w-full flex-col justify-center px-6 py-10 sm:px-12 lg:w-[52%] lg:px-20">
        <div className="mx-auto w-full max-w-[400px]">
          <Link className="group flex items-center gap-2.5" href="/">
            <span className="relative grid h-9 w-9 place-items-center overflow-hidden rounded-[10px] bg-primary text-[13px] font-extrabold tracking-tight text-primary-foreground shadow-sm">
              BAI
              <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-white/25" />
            </span>
            <span className="text-[15px] font-semibold tracking-tight text-foreground">
              BAI Incubator
            </span>
          </Link>

          {children}

          <p className="mt-10 flex items-center gap-1.5 text-[11px] text-muted-foreground/80">
            <ShieldCheck className="h-3.5 w-3.5" />
            Simulated prototype — no real credentials are stored.
          </p>
        </div>
      </div>

      <div className="relative hidden overflow-hidden bg-[#0E1020] lg:block lg:w-[48%]">
        <div className="pointer-events-none absolute -right-24 top-0 h-[420px] w-[420px] rounded-full bg-[#635BFF]/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-10 h-[320px] w-[320px] rounded-full bg-[#16A36A]/20 blur-3xl" />
        <div className="relative flex h-full flex-col justify-between px-14 py-16">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11.5px] font-medium text-white/70">
            <span className="h-1.5 w-1.5 rounded-full bg-[#635BFF]" />
            {eyebrow}
          </span>
          <div>
            <h2 className="max-w-sm text-[30px] font-semibold leading-tight tracking-tight text-white">
              {heading}
            </h2>
            <ul className="mt-8 space-y-3.5">
              {bullets.map((b) => (
                <li
                  key={b}
                  className="flex items-start gap-2.5 text-[13px] leading-relaxed text-white/65"
                >
                  <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-white/10">
                    <Check className="h-2.5 w-2.5 text-white" />
                  </span>
                  {b}
                </li>
              ))}
            </ul>
          </div>
          <div className="grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
            {stats.map((s) => (
              <div key={s.label}>
                <p className="text-[18px] font-semibold text-white">{s.value}</p>
                <p className="mt-0.5 text-[10.5px] uppercase tracking-wider text-white/45">
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
