import { Lock, Server, Check, Database, FileText } from "lucide-react";

const generalFeatures = [
  "Workspace-level isolation",
  "Standard resource allocation",
  "Cost-effective execution",
  "Full audit logging",
];

const privateFeatures = [
  "Dedicated environment",
  "Isolated compute",
  "Configurable resources",
  "Dedicated monitoring",
];

const connectors = [
  "Accounting & Finance",
  "CRM",
  "Productivity",
  "Cloud Storage",
  "Databases",
  "Cloud Infrastructure",
  "Communication",
  "Project Management",
  "E-commerce",
  "HR & Payroll",
  "IT Service Management",
  "Custom Business Systems",
];

export function Security() {
  return (
    <section id="security" className="border-y border-border bg-white">
      <div className="mx-auto max-w-6xl px-5 py-20">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
            Security &amp; infrastructure
          </p>
          <h2 className="mt-3 text-[28px] font-semibold tracking-tight text-foreground sm:text-[32px]">
            Choose the environment your data requires
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
            Shared infrastructure is isolated per workspace — never unrestricted shared
            access. Agents that cannot meet an environment&apos;s technical requirements
            are never offered in it.
          </p>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          <div className="rounded-xl border border-border bg-background p-8">
            <div className="flex items-center gap-2.5">
              <Lock className="h-4 w-4 text-muted-foreground" />
              <h3 className="text-[16px] font-semibold tracking-tight text-foreground">
                General-Security Environment
              </h3>
            </div>
            <p className="mt-3 text-[13.5px] leading-relaxed text-muted-foreground">
              BAI-managed shared infrastructure with workspace-level separation, standard
              resource allocation and standard security configuration.
            </p>
            <ul className="mt-6 space-y-2.5">
              {generalFeatures.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2 text-[13.5px] text-foreground/80"
                >
                  <Check className="h-3.5 w-3.5 text-success" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative overflow-hidden rounded-xl border border-primary/25 bg-gradient-to-br from-[#635BFF]/[0.08] via-white to-white p-8 shadow-card">
            <div className="flex items-center gap-2.5">
              <Server className="h-4 w-4 text-primary" />
              <h3 className="text-[16px] font-semibold tracking-tight text-foreground">
                Private High-Security Environment
              </h3>
            </div>
            <p className="mt-3 text-[13.5px] leading-relaxed text-muted-foreground">
              A separately provisioned, isolated server environment with additional
              infrastructure controls, dedicated monitoring and configurable resource
              allocation.
            </p>
            <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
              {privateFeatures.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2 text-[13.5px] text-foreground/80"
                >
                  <Check className="h-3.5 w-3.5 text-primary" />
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-7 inline-flex items-baseline gap-2 rounded-lg border border-primary/15 bg-white/70 px-3.5 py-2">
              <span className="text-[20px] font-semibold tracking-tight text-foreground">
                $249
              </span>
              <span className="text-[12.5px] text-muted-foreground">
                / month per environment
              </span>
            </div>
          </div>
        </div>

        <div className="mt-14 rounded-xl border border-border bg-background p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-[14px] font-semibold tracking-tight text-foreground">
              Connector coverage
            </h3>
            <span className="text-[12.5px] text-muted-foreground">
              Built-in · configured · custom
            </span>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {connectors.map((item) => (
              <span
                key={item}
                className="rounded-full border border-border bg-white px-3 py-1.5 text-[12.5px] text-muted-foreground"
              >
                {item}
              </span>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-border pt-5 text-[12.5px] text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <Lock className="h-3.5 w-3.5" /> OAuth 2.0
            </span>
            <span className="inline-flex items-center gap-2">
              <Database className="h-3.5 w-3.5" /> API keys &amp; bearer tokens
            </span>
            <span className="inline-flex items-center gap-2">
              <Server className="h-3.5 w-3.5" /> MCP server endpoints
            </span>
            <span className="inline-flex items-center gap-2">
              <FileText className="h-3.5 w-3.5" /> Secure file uploads
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
