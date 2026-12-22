import {
  ArrowUpRight,
  Calendar,
  Clock,
  FolderKanban,
  Plus,
  RefreshCw,
} from "lucide-react";

const deployments = [
  {
    id: "1",
    initials: "FA",
    avatarBg: "#645cff",
    name: "Finance & Accounting Agent",
    environment: "Private",
    tasks: 12,
    completed: 8,
    inflight: 2,
    tokens: 245800,
    spend: 34.41,
    recurring: 2,
    lastActivity: "Today, 10:42 AM",
  },
  {
    id: "2",
    initials: "BO",
    avatarBg: "#0ea371",
    name: "Business Operations Agent",
    environment: "General",
    tasks: 9,
    completed: 6,
    inflight: 1,
    tokens: 189400,
    spend: 22.73,
    recurring: 1,
    lastActivity: "Today, 09:18 AM",
  },
  {
    id: "3",
    initials: "RA",
    avatarBg: "#d97745",
    name: "Research & Analysis Agent",
    environment: "Private",
    tasks: 7,
    completed: 5,
    inflight: 1,
    tokens: 156200,
    spend: 24.99,
    recurring: 0,
    lastActivity: "Yesterday",
  },
  {
    id: "4",
    initials: "CR",
    avatarBg: "#4c6ef5",
    name: "Contract Review Agent",
    environment: "Private",
    tasks: 5,
    completed: 4,
    inflight: 0,
    tokens: 98200,
    spend: 15.71,
    recurring: 1,
    lastActivity: "Yesterday",
  },
  {
    id: "5",
    initials: "DM",
    avatarBg: "#d9468f",
    name: "Data Management Agent",
    environment: "General",
    tasks: 8,
    completed: 5,
    inflight: 2,
    tokens: 210500,
    spend: 25.26,
    recurring: 0,
    lastActivity: "Dec 19, 2026",
  },
  {
    id: "6",
    initials: "SA",
    avatarBg: "#0891b2",
    name: "Sales Analytics Agent",
    environment: "Private",
    tasks: 4,
    completed: 3,
    inflight: 0,
    tokens: 76400,
    spend: 12.22,
    recurring: 1,
    lastActivity: "Dec 18, 2026",
  },
];

const tasks = [
  {
    id: "TSK-2026-084",
    description: "Reconcile November invoices",
    agentName: "Finance & Accounting Agent",
    status: "Running",
    tokens: 24500,
    startedAt: "Dec 21, 2026",
  },
  {
    id: "TSK-2026-083",
    description: "Review vendor contracts",
    agentName: "Contract Review Agent",
    status: "Completed",
    tokens: 18200,
    startedAt: "Dec 21, 2026",
  },
  {
    id: "TSK-2026-082",
    description: "Update CRM pipeline records",
    agentName: "Business Operations Agent",
    status: "Completed",
    tokens: 12600,
    startedAt: "Dec 20, 2026",
  },
  {
    id: "TSK-2026-081",
    description: "Prepare sales performance report",
    agentName: "Sales Analytics Agent",
    status: "Queued",
    tokens: 8900,
    startedAt: "Dec 20, 2026",
  },
  {
    id: "TSK-2026-080",
    description: "Categorise monthly expenses",
    agentName: "Finance & Accounting Agent",
    status: "Completed",
    tokens: 15400,
    startedAt: "Dec 19, 2026",
  },
];

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

function ProgressBar({
  value,
  tone = "primary",
}: {
  value: number;
  tone?: "primary" | "warning" | "success";
}) {
  const fill =
    tone === "success"
      ? "bg-[#16a26a]"
      : tone === "warning"
        ? "bg-[#da9620]"
        : "bg-[#645cff]";

  return (
    <div className="h-1 w-full overflow-hidden rounded-full bg-[#f1f2f9]">
      <div
        className={`h-full rounded-full ${fill}`}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Active: "bg-[#16a26a]/10 text-[#16a26a] border-[#16a26a]/20",
    Completed: "bg-[#16a26a]/10 text-[#16a26a] border-[#16a26a]/20",
    Running: "bg-[#645cff]/10 text-[#645cff] border-[#645cff]/20",
    Queued: "bg-[#da9620]/10 text-[#b7780f] border-[#da9620]/25",
  };

  const dotStyles: Record<string, string> = {
    Active: "bg-[#16a26a]",
    Completed: "bg-[#16a26a]",
    Running: "bg-[#645cff]",
    Queued: "bg-[#da9620]",
  };

  return (
    <span
      className={`inline-flex items-center gap-[6px] whitespace-nowrap rounded-full border px-2 py-[2px] text-[11.5px] font-medium ${
        styles[status] ?? "border-[#e9ebf1] bg-[#f1f2f9] text-[#717a8e]"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          dotStyles[status] ?? "bg-[#717a8e]"
        }`}
      />
      {status}
    </span>
  );
}

export default function ProjectsDesign() {
  const runningAgents = deployments.filter((agent) => agent.inflight > 0).length;
  const runningTasks = tasks.filter(
    (task) => task.status === "Running" || task.status === "Queued"
  ).length;
  const completedTasks = tasks.filter((task) => task.status === "Completed").length;
  const recurringSchedules = deployments.reduce(
    (total, agent) => total + agent.recurring,
    0
  );

  const kpis = [
    {
      label: "Active deployments",
      value: String(runningAgents),
      sub: `${deployments.length} agents deployed`,
      icon: FolderKanban,
      tone: "primary" as const,
      pct: Math.round((runningAgents / deployments.length) * 100),
      iconBg: "bg-[#f1f0ff] text-[#645cff]",
    },
    {
      label: "Tasks in flight",
      value: String(runningTasks),
      sub: "running or queued",
      icon: Clock,
      tone: "warning" as const,
      pct: Math.round((runningTasks / tasks.length) * 100),
      iconBg: "bg-[#fffbeb] text-[#da9620]",
    },
    {
      label: "Completed tasks",
      value: String(completedTasks),
      sub: "delivered results",
      icon: Calendar,
      tone: "success" as const,
      pct: Math.round((completedTasks / tasks.length) * 100),
      iconBg: "bg-[#ecfdf5] text-[#16a26a]",
    },
    {
      label: "Recurring schedules",
      value: String(recurringSchedules),
      sub: "running automatically",
      icon: RefreshCw,
      tone: "primary" as const,
      pct: Math.min(100, recurringSchedules * 20),
      iconBg: "bg-[#f1f0ff] text-[#645cff]",
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#717a8e]">
            Projects
          </p>
          <h1 className="mt-1 text-[27px] font-semibold leading-[1.25] tracking-[-0.02em] text-[#161822]">
            Active AI Deployments
          </h1>
          <p className="mt-1 text-[13.5px] text-[#717a8e]">
            Every agent deployment in your workspace, the tasks assigned to it
            and the results it has produced.
          </p>
        </div>

        <button
          type="button"
          className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#645cff] px-4 text-[13px] font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          Assign new task
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;

          return (
            <div
              key={kpi.label}
              className="rounded-xl border border-[#e9ebf1] bg-white p-5 shadow-[0_1px_3px_rgba(20,20,40,0.04)]"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#717a8e]">
                  {kpi.label}
                </span>
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full ${kpi.iconBg}`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </span>
              </div>
              <p className="mt-3 text-[26px] font-semibold leading-none text-[#161822] tabular-nums">
                {kpi.value}
              </p>
              <p className="mb-3 mt-2 text-[12px] text-[#717a8e]">{kpi.sub}</p>
              <ProgressBar value={kpi.pct} tone={kpi.tone} />
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {deployments.map((agent) => (
          <div
            key={agent.id}
            className="flex flex-col justify-between rounded-xl border border-[#e9ebf1] bg-white p-5 shadow-[0_1px_3px_rgba(20,20,40,0.04)]"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[12px] font-bold text-white"
                    style={{ backgroundColor: agent.avatarBg }}
                  >
                    {agent.initials}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[13.5px] font-semibold text-[#161822]">
                      {agent.name}
                    </p>
                    <p className="truncate text-[11.5px] text-[#717a8e]">
                      {agent.environment} Server · {agent.tasks} Tasks
                    </p>
                  </div>
                </div>
                <StatusBadge status={agent.inflight > 0 ? "Running" : "Active"} />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-[#f0f2f7] pt-3 text-[12px]">
                <div>
                  <p className="text-[#717a8e]">Completed</p>
                  <p className="mt-0.5 font-semibold text-[#161822] tabular-nums">
                    {agent.completed}
                  </p>
                </div>
                <div>
                  <p className="text-[#717a8e]">In flight</p>
                  <p className="mt-0.5 font-semibold text-[#161822] tabular-nums">
                    {agent.inflight}
                  </p>
                </div>
                <div>
                  <p className="text-[#717a8e]">Tokens</p>
                  <p className="mt-0.5 font-semibold text-[#161822] tabular-nums">
                    {formatNumber(agent.tokens)}
                  </p>
                </div>
                <div>
                  <p className="text-[#717a8e]">Spend</p>
                  <p className="mt-0.5 font-semibold text-[#161822] tabular-nums">
                    ${agent.spend.toFixed(2)}
                  </p>
                </div>
              </div>

              {agent.recurring > 0 && (
                <div className="mt-3 rounded-lg bg-[#f5f4ff] px-3 py-1.5 text-[11.5px] font-medium text-[#645cff]">
                  {agent.recurring} recurring schedule
                  {agent.recurring === 1 ? "" : "s"}
                </div>
              )}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-[#f0f2f7] pt-3 text-[12px]">
              <span className="text-[#717a8e]">
                Last activity {agent.lastActivity}
              </span>
              <span className="inline-flex items-center gap-0.5 font-medium text-[#645cff]">
                Tasks <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>
        ))}
      </div>

      <section className="overflow-hidden rounded-xl border border-[#e9ebf1] bg-white shadow-[0_1px_3px_rgba(20,20,40,0.04)]">
        <div className="border-b border-[#f1f2f9] px-5 py-4">
          <h2 className="text-[14.5px] font-semibold text-[#161822]">
            Task assignments
          </h2>
          <p className="mt-0.5 text-[12px] text-[#717a8e]">
            Individual tasks across all deployments
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#f1f2f9] bg-[#fafbfd] text-[10.5px] font-semibold uppercase tracking-[0.05em] text-[#717a8e]">
                <th className="py-2.5 pl-5 pr-3">Task</th>
                <th className="px-3 py-2.5">Agent</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5 text-right">Tokens</th>
                <th className="py-2.5 pl-3 pr-5 text-right">Started</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0f2f7]">
              {tasks.map((task) => (
                <tr key={task.id} className="hover:bg-[#f8f9fc]">
                  <td className="max-w-[300px] py-3 pl-5 pr-3">
                    <p className="font-mono text-[12px] font-semibold text-[#645cff]">
                      {task.id}
                    </p>
                    <p className="mt-0.5 truncate text-[12px] text-[#717a8e]">
                      {task.description}
                    </p>
                  </td>
                  <td className="px-3 py-3 text-[12.5px] text-[#161822]">
                    {task.agentName}
                  </td>
                  <td className="px-3 py-3">
                    <StatusBadge status={task.status} />
                  </td>
                  <td className="px-3 py-3 text-right text-[12.5px] font-medium text-[#161822] tabular-nums">
                    {formatNumber(task.tokens)}
                  </td>
                  <td className="whitespace-nowrap py-3 pl-3 pr-5 text-right text-[12px] text-[#717a8e] tabular-nums">
                    {task.startedAt}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
