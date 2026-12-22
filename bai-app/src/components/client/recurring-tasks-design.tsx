"use client";

import { useState } from "react";
import {
  RefreshCw,
  Pause,
  Play,
  Calendar,
  Trash2,
  X,
} from "lucide-react";

const recurringTasks = [
  {
    id: "REC-001",
    agentName: "Claude Business Assistant",
    title: "Weekly financial reconciliation",
    enabled: true,
    schedule: "Weekly · Mondays 07:00",
    nextRun: "Dec 22, 2026 · 07:00 AM",
    environment: "Private",
    budget: "$52 / run",
    tokens: "6,500",
    latestTask: "TSK-2026-084",
  },
  {
    id: "REC-002",
    agentName: "GPT Operations Agent",
    title: "Daily operations performance digest",
    enabled: true,
    schedule: "Daily · 08:30 AM",
    nextRun: "Dec 22, 2026 · 08:30 AM",
    environment: "Private",
    budget: "$64 / run",
    tokens: "8,000",
    latestTask: "TSK-2026-081",
  },
  {
    id: "REC-003",
    agentName: "Qwen Business Agent",
    title: "Monthly sales analytics report",
    enabled: false,
    schedule: "Monthly · 1st day 09:00",
    nextRun: "Jan 1, 2027 · 09:00 AM",
    environment: "General",
    budget: "$40 / run",
    tokens: "5,000",
    latestTask: "TSK-2026-079",
  },
  {
    id: "REC-004",
    agentName: "Claude Business Assistant",
    title: "Weekly competitor pricing review",
    enabled: true,
    schedule: "Weekly · Fridays 08:00",
    nextRun: "Dec 25, 2026 · 08:00 AM",
    environment: "Private",
    budget: "$72 / run",
    tokens: "9,000",
    latestTask: "Pending",
  },
];

export default function RecurringTasksDesign() {
  const [modalOpen, setModalOpen] = useState(false);
  const [tasks, setTasks] = useState(recurringTasks);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#717a8e]">
            Workspace
          </p>
          <h1 className="mt-1 text-[27px] font-semibold leading-[1.25] tracking-[-0.02em] text-[#161822]">
            Recurring Tasks
          </h1>
          <p className="mt-1 text-[13.5px] text-[#717a8e]">
            Scheduled workflows with their own budget caps. Each run is billed at execution and can be paused at any time.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#645cff] px-4 text-[13px] font-semibold text-white hover:bg-[#534be6]"
        >
          <RefreshCw className="h-4 w-4" />
          New recurring task
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {tasks.map((item) => (
          <div key={item.id} className="rounded-xl border border-[#e9ebf1] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-[14.5px] font-semibold text-[#161822]">
                  {item.agentName}
                </h2>
                <p className="mt-0.5 truncate text-[12.5px] text-[#717a8e]">
                  {item.title}
                </p>
              </div>

              <span
                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                  item.enabled
                    ? "bg-[#ecfdf5] text-[#159663]"
                    : "bg-[#f1f2f5] text-[#717a8e]"
                }`}
              >
                {item.enabled ? "Running" : "Paused"}
              </span>
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-[#f0f2f7] pt-4 text-[12.5px]">
              <div>
                <dt className="text-[#717a8e]">Schedule</dt>
                <dd className="mt-0.5 font-medium text-[#161822]">
                  {item.schedule}
                </dd>
              </div>

              <div>
                <dt className="text-[#717a8e]">Next run</dt>
                <dd className="mt-0.5 font-medium text-[#161822]">
                  {item.nextRun}
                </dd>
              </div>

              <div>
                <dt className="text-[#717a8e]">Environment</dt>
                <dd className="mt-0.5 font-medium text-[#161822]">
                  {item.environment}
                </dd>
              </div>

              <div>
                <dt className="text-[#717a8e]">Est. budget cap</dt>
                <dd className="mt-0.5 font-medium tabular-nums text-[#161822]">
                  {item.budget}
                </dd>
              </div>

              <div>
                <dt className="text-[#717a8e]">Avg. tokens / run</dt>
                <dd className="mt-0.5 font-medium tabular-nums text-[#161822]">
                  {item.tokens}
                </dd>
              </div>

              <div>
                <dt className="text-[#717a8e]">Latest task</dt>
                <dd className="mt-0.5">
                  {item.latestTask === "Pending" ? (
                    <span className="text-[#717a8e]">Pending</span>
                  ) : (
                    <span className="font-mono font-semibold text-[#645cff]">
                      {item.latestTask}
                    </span>
                  )}
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#f0f2f7] pt-4">
              <button
                type="button"
                onClick={() =>
                  setTasks((current) =>
                    current.map((task) =>
                      task.id === item.id
                        ? { ...task, enabled: !task.enabled }
                        : task
                    )
                  )
                }
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#e9ebf1] bg-white px-3 text-[12.5px] font-medium text-[#161822] hover:bg-[#f1f2f9]"
              >
                {item.enabled ? (
                  <Pause className="h-3.5 w-3.5" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
                {item.enabled ? "Pause" : "Resume"}
              </button>

              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#e9ebf1] bg-white px-3 text-[12.5px] font-medium text-[#161822] hover:bg-[#f1f2f9]"
              >
                <Calendar className="h-3.5 w-3.5" />
                Edit schedule
              </button>

              <button
                type="button"
                onClick={() =>
                  setTasks((current) =>
                    current.filter((task) => task.id !== item.id)
                  )
                }
                className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-[12.5px] font-medium text-[#717a8e] hover:bg-[#fef2f2] hover:text-[#dc4c4c]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Cancel
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#111827]/40 p-4">
          <div className="my-auto w-full max-w-md rounded-xl border border-[#e9ebf1] bg-white p-5 shadow-xl">
            <div className="mb-1 flex items-start justify-between">
              <div>
                <h2 className="text-[17px] font-semibold text-[#161822]">
                  New recurring task
                </h2>
                <p className="mt-1 text-[12.5px] text-[#717a8e]">
                  Configure cadence, assigned agent, and environment.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-md p-1 text-[#717a8e] hover:bg-[#f1f2f9]"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-3.5">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#4e5668]">
                  Task title
                </label>
                <input
                  type="text"
                  placeholder="e.g., Weekly pipeline hygiene digest"
                  className="w-full rounded-lg border border-[#e9ebf1] px-3 py-2 text-[13px] outline-none focus:border-[#645cff]"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#4e5668]">
                  Agent
                </label>
                <select className="w-full rounded-lg border border-[#e9ebf1] bg-white px-3 py-2 text-[13px] text-[#161822] outline-none focus:border-[#645cff]">
                  <option>Claude Business Assistant</option>
                  <option>GPT Operations Agent</option>
                  <option>Qwen Business Agent</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#4e5668]">
                  Schedule
                </label>
                <input
                  type="text"
                  defaultValue="Weekly · Mondays 07:00"
                  className="w-full rounded-lg border border-[#e9ebf1] px-3 py-2 text-[13px] outline-none focus:border-[#645cff]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-[#4e5668]">
                    Environment
                  </label>
                  <select className="w-full rounded-lg border border-[#e9ebf1] bg-white px-3 py-2 text-[13px] text-[#161822]">
                    <option>Private</option>
                    <option>General</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[12px] font-medium text-[#4e5668]">
                    Est. tokens / run
                  </label>
                  <input
                    type="number"
                    defaultValue="6500"
                    className="w-full rounded-lg border border-[#e9ebf1] px-3 py-2 text-[13px] outline-none focus:border-[#645cff]"
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2 border-t border-[#f0f2f7] pt-4">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="h-9 rounded-lg border border-[#e9ebf1] px-4 text-[12.5px] font-medium text-[#4e5668] hover:bg-[#f1f2f9]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="h-9 rounded-lg bg-[#645cff] px-4 text-[12.5px] font-semibold text-white hover:bg-[#534be6]"
              >
                Create schedule
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
