'use client';

import { useState } from "react";
import { useWorkspace } from "../context/WorkspaceContext";
import { filterTasks, formatCurrency } from "../lib/workspaceRules";
import { Card, EmptyState, Modal, PageHeader, StatusPill } from "../ui/Primitives";
const TASK_FILTERS = ["All tasks", "Running", "Completed", "Failed", "Cancelled"];
function TaskLogsPage() {
  const { state, globalSearch } = useWorkspace();
  const [filter, setFilter] = useState("All tasks");
  const [selectedTask, setSelectedTask] = useState(null);
  const filtered = filterTasks(state.tasks, filter, globalSearch);
  return <div>
      <PageHeader
    eyebrow="OBSERVABILITY"
    title="Assigned Task Logs"
    subtitle="Executions assigned to your agents. Client data is limited to the task scope — you never see another client's records."
  />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-border bg-[#f1f3f9] p-1">
          {TASK_FILTERS.map((f) => <button
    key={f}
    type="button"
    onClick={() => setFilter(f)}
    className={`rounded-lg px-3 py-1.5 text-[12.5px] font-medium transition-colors whitespace-nowrap ${filter === f ? "bg-white text-foreground shadow-[0_1px_2px_rgba(16,24,40,0.06)]" : "text-muted-foreground hover:text-foreground"}`}
  >
              {f}
            </button>)}
        </div>
        <span className="text-[12px] text-muted-foreground tabular-nums">
          Scoped access · {filtered.length} record{filtered.length === 1 ? "" : "s"}
        </span>
      </div>

      {filtered.length === 0 ? <EmptyState
    title="No matching task logs"
    description="Try switching the status filter or clearing the top search bar."
  /> : <Card className="overflow-hidden">
          <div className="overflow-x-auto thin-scroll">
            <table className="w-full min-w-[820px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border bg-[#f9fafc]">
                  <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Task</th>
                  <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Client</th>
                  <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Agent</th>
                  <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Environment</th>
                  <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Tokens</th>
                  <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Service</th>
                  <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Status</th>
                  <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((task) => <tr
    key={task.id}
    onClick={() => setSelectedTask(task)}
    className="cursor-pointer transition-colors hover:bg-[#fafbfe]"
  >
                    <td className="px-5 py-3.5 font-mono text-[12.5px] font-semibold text-primary">
                      {task.id}
                    </td>
                    <td className="px-3 py-3.5 text-[13px] text-foreground">{task.client}</td>
                    <td className="px-3 py-3.5 text-[13px] text-muted-foreground">{task.agentName}</td>
                    <td className="px-3 py-3.5">
                      <span className="rounded-md border border-border bg-[#f6f7fb] px-2 py-0.5 text-[11.5px] font-medium text-[#4a5263]">
                        {task.environment}
                      </span>
                    </td>
                    <td className="px-3 py-3.5 text-[13px] text-foreground tabular-nums">
                      {task.tokens.toLocaleString()}
                    </td>
                    <td className="px-3 py-3.5 text-[13px] font-medium text-foreground tabular-nums">
                      {formatCurrency(task.serviceCharge, 2)}
                    </td>
                    <td className="px-3 py-3.5">
                      <StatusPill status={task.status} />
                    </td>
                    <td className="px-5 py-3.5 text-[12.5px] text-muted-foreground tabular-nums whitespace-nowrap">
                      {task.date}
                    </td>
                  </tr>)}
              </tbody>
            </table>
          </div>
        </Card>}

      <Modal
    open={Boolean(selectedTask)}
    onClose={() => setSelectedTask(null)}
    title={selectedTask ? `Task ${selectedTask.id}` : ""}
    subtitle={selectedTask ? `${selectedTask.client} \xB7 ${selectedTask.agentName}` : ""}
  >
        {selectedTask ? <div className="space-y-4 text-[13px]">
            <div className="flex items-center justify-between">
              <StatusPill status={selectedTask.status} />
              <span className="font-mono text-[12px] text-muted-foreground">{selectedTask.model}</span>
            </div>
            <p className="rounded-xl border border-border bg-[#f9fafc] p-3.5 leading-relaxed text-foreground">
              {selectedTask.summary}
            </p>
            <dl className="grid grid-cols-2 gap-3 rounded-xl border border-border p-4">
              <div>
                <dt className="text-[11.5px] text-muted-foreground">Environment</dt>
                <dd className="mt-0.5 font-semibold text-foreground">{selectedTask.environment}</dd>
              </div>
              <div>
                <dt className="text-[11.5px] text-muted-foreground">Duration</dt>
                <dd className="mt-0.5 font-semibold text-foreground tabular-nums">{selectedTask.durationSec}s</dd>
              </div>
              <div>
                <dt className="text-[11.5px] text-muted-foreground">Input / Output tokens</dt>
                <dd className="mt-0.5 font-semibold text-foreground tabular-nums">
                  {selectedTask.inputTokens.toLocaleString()} / {selectedTask.outputTokens.toLocaleString()}
                </dd>
              </div>
              <div>
                <dt className="text-[11.5px] text-muted-foreground">Service charge</dt>
                <dd className="mt-0.5 font-semibold text-foreground tabular-nums">
                  {formatCurrency(selectedTask.serviceCharge, 2)}
                </dd>
              </div>
            </dl>
          </div> : null}
      </Modal>
    </div>;
}
export {
  TaskLogsPage
};
