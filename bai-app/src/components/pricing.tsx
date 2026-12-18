import Link from "next/link";
import { Check } from "lucide-react";

const plans = [
  {
    name: "General Security",
    price: "Pay per task",
    note: "",
    description:
      "For standard business workflows on BAI's managed shared infrastructure.",
    features: [
      "Workspace-level isolation",
      "Standard resource allocation",
      "All approved agents",
      "Token-based billing",
      "Audit logging",
    ],
    cta: "Start as a Client",
    href: "/client/register",
    featured: false,
  },
  {
    name: "Private High-Security",
    price: "$249 / mo",
    note: "",
    description:
      "Dedicated, isolated server environments with additional infrastructure controls.",
    features: [
      "Dedicated environment",
      "Isolated compute",
      "Configurable resources",
      "Private-only agents",
      "Dedicated monitoring",
      "Priority support",
    ],
    cta: "Talk to Platform",
    href: "/client/register",
    featured: true,
  },
  {
    name: "Enterprise Program",
    price: "Custom",
    note: "",
    description:
      "Multi-entity organizations, custom contracts and negotiated token pricing.",
    features: [
      "Multiple workspaces",
      "Custom agent contracts",
      "Reserved token inventory",
      "SSO & delegated admin",
      "Named security contact",
    ],
    cta: "Request Access",
    href: "/client/register",
    featured: false,
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="mx-auto max-w-6xl px-5 py-20">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
          Pricing
        </p>
        <h2 className="mt-3 text-[28px] font-semibold tracking-tight text-foreground sm:text-[32px]">
          Pay for outcomes, not subscriptions you don&apos;t use
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
          Token credits, infrastructure fees and agent service charges are always shown
          separately — never collapsed into one opaque number.
        </p>
      </div>

      <div className="mt-11 grid gap-5 lg:grid-cols-3">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`flex flex-col rounded-xl border p-7 ${
              plan.featured
                ? "border-primary/30 bg-white shadow-float ring-1 ring-primary/10"
                : "border-border bg-card shadow-card"
            }`}
          >
            {plan.featured && (
              <span className="mb-3 inline-flex w-fit items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary">
                Most selected
              </span>
            )}
            <h3 className="text-[16px] font-semibold tracking-tight text-foreground">
              {plan.name}
            </h3>
            <div className="mt-3 flex items-baseline gap-1.5">
              <span className="text-[26px] font-semibold tracking-tight text-foreground">
                {plan.price}
              </span>
            </div>
            <p className="mt-3 min-h-[40px] text-[13px] leading-relaxed text-muted-foreground">
              {plan.description}
            </p>
            <ul className="mt-5 flex-1 space-y-2.5 border-t border-border pt-5">
              {plan.features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-2 text-[13px] text-foreground/80"
                >
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
                  {feature}
                </li>
              ))}
            </ul>
            <Link
              href={plan.href}
              className={`mt-7 inline-flex h-10 w-full items-center justify-center gap-2 whitespace-nowrap rounded-md px-4 py-2 text-[13.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring ${
                plan.featured
                  ? "bg-primary text-primary-foreground shadow hover:bg-primary/90"
                  : "border border-input bg-transparent shadow-sm hover:bg-accent hover:text-accent-foreground"
              }`}
            >
              {plan.cta}
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
