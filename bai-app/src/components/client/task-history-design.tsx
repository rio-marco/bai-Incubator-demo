"use client";

import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Plus,
  Search,
  Trash2,
} from "lucide-react";

const tabs = [
  "All",
  "Running",
  "Completed",
  "Awaiting review",
  "Failed",
  "Cancelled",
];

const tasks = [
  {
    id: "TSK-2026-084",
    description: "Monthly financial reconciliation and reporting",
    agent: "Finance & Accounting Agent",
    environment: "Private",
    tokens: 18420,
    cost: "$2.84",
    status: "Completed",
    started: "Dec 21, 2026 · 10:42 AM",
  },
  {
    id: "TSK-2026-083",
    description: "Research competitor pricing and market trends",
    agent: "Research & Analysis Agent",
    environment: "General",
    tokens: 12650,
    cost: "$1.92",
    status: "Running",
    started: "Dec 21, 2026 · 10:18 AM",
  },
  {
    id: "TSK-2026-082",
    description: "Review vendor agreement and identify risks",
    agent: "Contract Review Agent",
    environment: "Private",
    tokens: 9850,
    cost: "$1.48",
    status: "Awaiting Client Review",
    started: "Dec 21, 2026 · 09:35 AM",
  },
  {
    id: "TSK-2026-081",
    description: "Prepare weekly business performance summary",
    agent: "Business Operations Agent",
    environment: "Private",
    tokens: 15200,
    cost: "$2.30",
    status: "Completed",
    started: "Dec 20, 2026 · 04:12 PM",
  },
  {
    id: "TSK-2026-080",
    description: "Import and validate customer records",
    agent: "Data Management Agent",
    environment: "General",
    tokens: 6420,
    cost: "$0.96",
    status: "Failed",
    started: "Dec 20, 2026 · 02:48 PM",
  },
  {
    id: "TSK-2026-079",
    description: "Generate monthly sales analytics dashboard",
    agent: "Sales Analytics Agent",
    environment: "Private",
    tokens: 22100,
    cost: "$3.32",
    status: "Cancelled",
    started: "Dec 19, 2026 · 11:26 AM",
  },
];

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Completed: "bg-[#e9f8f0] text-[#168653]",
    Running: "bg-[#f0edff] text-[#6555d9]",
    "Awaiting Client Review": "bg-[#fff6e6] text-[#b77916]",
    Failed: "bg-[#fff0f0] text-[#d34b4b]",
    Cancelled: "bg-[#f1f2f5] text-[#717a8e]",
  };

  const dotStyles: Record<string, string> = {
    Completed: "bg-[#16a26a]",
    Running: "bg-[#7565ed]",
    "Awaiting Client Review": "bg-[#d99b2b]",
    Failed: "bg-[#e05252]",
    Cancelled: "bg-[#9299a8]",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[10.5px] font-semibold ${
        styles[status] ?? "bg-[#f1f2f5] text-[#717a8e]"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotStyles[status] ?? "bg-[#9299a8]"}`} />
      {status}
    </span>
  );
}

export default function TaskHistoryDesign() {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#717a8e]">
            Workspace
          </p>
          <h1 className="mt-1 text-[27px] font-semibold leading-[1.25] tracking-[-0.02em] text-[#161822]">
            Task History
          </h1>
          <p className="mt-1 text-[13.5px] text-[#717a8e]">
            Every execution with its agent, environment, token usage and billing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#e9ebf1] bg-white px-3.5 text-[12.5px] font-medium text-[#161822] hover:bg-[#f1f2f9]"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#645cff] px-3.5 text-[12.5px] font-semibold text-white hover:bg-[#534be6]"
          >
            <Plus className="h-3.5 w-3.5" />
            New task
          </button>
        </div>
      </div>

      <section className="overflow-hidden rounded-xl border border-[#e9ebf1] bg-white shadow-[0_2px_8px_rgba(20,25,45,0.025)]">
        <div className="flex flex-col justify-between gap-3 border-b border-[#f1f2f9] p-4 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#f1f2f9] p-1">
            {tabs.map((tab, index) => (
              <button
                key={tab}
                type="button"
                className={`whitespace-nowrap rounded-md px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
                  index === 0
                    ? "bg-white text-[#161822] shadow-sm"
                    : "text-[#717a8e] hover:text-[#161822]"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              defaultValue="All"
              aria-label="Filter by environment"
              className="h-9 rounded-lg border border-[#e9ebf1] bg-white px-2.5 text-[12.5px] text-[#161822] outline-none"
            >
              <option value="All">All environments</option>
              <option value="Private">Private</option>
              <option value="General">General</option>
            </select>

            <div className="relative w-full sm:w-52">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#717a8e]" />
              <input
                type="search"
                placeholder="Search tasks..."
                aria-label="Search tasks"
                className="h-9 w-full rounded-lg border border-[#e9ebf1] bg-white pl-8 pr-3 text-[12.5px] text-[#161822] outline-none placeholder:text-[#9aa1ae] focus:border-[#645cff]"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#f1f2f9] bg-[#fafbfd] text-[10.5px] font-semibold uppercase tracking-[0.05em] text-[#717a8e]">
                <th className="py-2.5 pl-5 pr-3">
                  <span className="inline-flex items-center gap-1">
                    Task <ArrowUpDown className="h-3 w-3" />
                  </span>
                </th>
                <th className="px-3 py-2.5">
                  <span className="inline-flex items-center gap-1">
                    Agent <ArrowUpDown className="h-3 w-3" />
                  </span>
                </th>
                <th className="px-3 py-2.5">Environment</th>
                <th className="px-3 py-2.5 text-right">
                  <span className="inline-flex items-center gap-1">
                    Tokens <ArrowUpDown className="h-3 w-3" />
                  </span>
                </th>
                <th className="px-3 py-2.5 text-right">
                  <span className="inline-flex items-center gap-1">
                    Cost <ArrowUpDown className="h-3 w-3" />
                  </span>
                </th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5 text-right">Started</th>
                <th className="py-2.5 pl-2 pr-5 text-right" />
              </tr>
            </thead>

            <tbody className="divide-y divide-[#f0f2f7]">
              {tasks.map((task) => (
                <tr key={task.id} className="transition-colors hover:bg-[#f8f9fc]">
                  <td className="max-w-[270px] py-3.5 pl-5 pr-3">
                    <p className="font-mono text-[12px] font-semibold text-[#645cff]">
                      {task.id}
                    </p>
                    <p className="mt-0.5 truncate text-[12.5px] text-[#717a8e]">
                      {task.description}
                    </p>
                  </td>
                  <td className="px-3 py-3.5 text-[12.5px] font-medium text-[#161822]">
                    {task.agent}
                  </td>
                  <td className="px-3 py-3.5 text-[12.5px] text-[#4e5668]">
                    {task.environment}
                  </td>
                  <td className="px-3 py-3.5 text-right text-[12.5px] font-medium text-[#161822] tabular-nums">
                    {task.tokens.toLocaleString("en-US")}
                  </td>
                  <td className="px-3 py-3.5 text-right text-[12.5px] text-[#4e5668] tabular-nums">
                    {task.cost}
                  </td>
                  <td className="px-3 py-3.5">
                    <StatusBadge status={task.status} />
                  </td>
                  <td className="whitespace-nowrap px-3 py-3.5 text-right text-[12px] text-[#717a8e] tabular-nums">
                    {task.started}
                  </td>
                  <td className="whitespace-nowrap py-3.5 pl-2 pr-5 text-right">
                    <button
                      type="button"
                      aria-label={`Delete ${task.id}`}
                      className="rounded-md p-1.5 text-[#717a8e] hover:bg-[#fef2f2] hover:text-[#dc4c4c]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#f0f2f7] px-5 py-3 text-[12px] text-[#717a8e]">
          <span>
            Showing 1–6 of 6 tasks (6 total on workspace)
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled
              aria-label="Previous page"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#e9ebf1] bg-white text-[#4e5668] disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="px-2 font-medium text-[#161822] tabular-nums">
              1 / 1
            </span>
            <button
              type="button"
              disabled
              aria-label="Next page"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#e9ebf1] bg-white text-[#4e5668] disabled:opacity-40"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
