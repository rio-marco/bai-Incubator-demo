'use client';

import { useState } from "react";
import { Star } from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import {
  CLIENT_FEEDBACK_LIST,
  PERFORMANCE_BY_CATEGORY,
  PERFORMANCE_TREND_SERIES
} from "../data/seedData";
import { useWorkspace } from "../context/WorkspaceContext";
import { calculateAgentSummary } from "../lib/workspaceRules";
import { Card, KpiCard, PageHeader, ProgressBar, StatusPill } from "../ui/Primitives";
const TOOLTIP_STYLE = {
  backgroundColor: "#ffffff",
  border: "1px solid #e9ebf2",
  borderRadius: "10px",
  boxShadow: "0 4px 12px rgba(16,24,40,0.08)",
  fontSize: "12px"
};
function PerformancePage() {
  const { state } = useWorkspace();
  const [tab, setTab] = useState("Summary");
  const summary = calculateAgentSummary(state.agents);
  return <div>
      <PageHeader
    eyebrow={state.settings.organizationName}
    title="Agent Performance"
    subtitle="Compatibility, performance and efficiency are scored separately — never collapsed into one rating."
  />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
    label="COMPATIBILITY"
    value={`${summary.avgCompatibility || 96}%`}
    delta="+1"
    deltaTone="success"
    helper="integration & execution fit"
    progress={38}
    barColor="var(--primary)"
  />
        <KpiCard
    label="PERFORMANCE"
    value={`${summary.avgPerformance || 94}%`}
    delta="+1"
    deltaTone="success"
    helper="success, latency, reliability"
    progress={38}
    barColor="var(--success)"
  />
        <KpiCard
    label="EFFICIENCY"
    value={`${summary.avgEfficiency || 91}%`}
    delta="+1"
    deltaTone="success"
    helper="tokens vs. task complexity"
    progress={38}
    barColor="var(--warning)"
  />
        <KpiCard
    label="TOTAL TASKS"
    value="3,142"
    delta="+8.2%"
    deltaTone="success"
    helper="lifetime executions"
    progress={38}
    barColor="var(--primary)"
  />
      </div>

      {
    /* Segmented tab bar matching reference */
  }
      <div className="mt-5 inline-flex w-full sm:w-auto flex-wrap items-center gap-1 rounded-xl border border-border bg-[#f1f3f9] p-1">
        {["Summary", "By task category", "Client feedback"].map((t) => <button
    key={t}
    type="button"
    onClick={() => setTab(t)}
    className={`rounded-lg px-3.5 py-1.5 text-[12.5px] font-medium transition-colors whitespace-nowrap ${tab === t ? "bg-white text-foreground shadow-[0_1px_2px_rgba(16,24,40,0.06)]" : "text-muted-foreground hover:text-foreground"}`}
  >
            {t}
          </button>)}
      </div>

      {tab === "Summary" ? <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
          <Card className="overflow-hidden xl:col-span-2">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-[14px] font-semibold text-foreground">Historical trend</h2>
              <p className="mt-0.5 text-[12px] text-muted-foreground">
                Six-month evaluation history
              </p>
            </div>
            <div className="h-[310px] px-4 pt-5 pb-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={PERFORMANCE_TREND_SERIES}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eceef5" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#717b8e", fontSize: 11.5 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: "#717b8e", fontSize: 11.5 }} domain={[60, 100]} width={36} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Line type="monotone" dataKey="compatibility" name="Compatibility" stroke="#655cff" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="performance" name="Performance" stroke="#16a26a" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="efficiency" name="Efficiency" stroke="#d99720" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap items-center gap-5 px-5 pb-4 text-[12px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-primary" />
                Compatibility
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-success" />
                Performance
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-warning" />
                Efficiency
              </span>
            </div>
          </Card>

          <div className="space-y-4">
            <Card className="overflow-hidden">
              <div className="border-b border-border px-5 py-4">
                <h2 className="text-[14px] font-semibold text-foreground">Execution health</h2>
                <p className="mt-0.5 text-[12px] text-muted-foreground">Last 30 days</p>
              </div>
              <dl className="divide-y divide-border px-5 text-[13px]">
                {[
    ["Successful executions", "1,842"],
    ["Failed executions", "34"],
    ["Average execution time", "47s"],
    ["Average tokens / task", "12,480"],
    ["Evaluation date", "Dec 6, 2026"]
  ].map(([k, v]) => <div key={k} className="flex items-center justify-between py-3">
                    <dt className="text-muted-foreground">{k}</dt>
                    <dd className="font-semibold text-foreground tabular-nums">{v}</dd>
                  </div>)}
              </dl>
            </Card>

            <Card className="overflow-hidden">
              <div className="border-b border-border px-5 py-4">
                <h2 className="text-[14px] font-semibold text-foreground">Per-agent scores</h2>
              </div>
              <div className="space-y-4 p-5">
                {state.agents.slice(0, 2).map((agent) => <div key={agent.id} className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-semibold text-foreground">{agent.name}</span>
                      <StatusPill status={agent.status} />
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11.5px] text-muted-foreground">
                        <span>Compatibility</span>
                        <span className="font-medium text-foreground tabular-nums">{agent.compatibility}%</span>
                      </div>
                      <ProgressBar value={agent.compatibility} color="var(--primary)" />
                    </div>
                  </div>)}
              </div>
            </Card>
          </div>
        </div> : null}

      {tab === "By task category" ? <Card className="mt-4 overflow-hidden">
          <div className="overflow-x-auto thin-scroll">
            <table className="w-full min-w-[580px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border bg-[#f9fafc]">
                  <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Category</th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Tasks</th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Success Rate</th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Avg Latency</th>
                  <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Efficiency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {PERFORMANCE_BY_CATEGORY.map((row) => <tr key={row.category} className="hover:bg-[#fafbfe]">
                    <td className="px-5 py-3.5 text-[13px] font-semibold text-foreground">{row.category}</td>
                    <td className="px-4 py-3.5 text-[13px] text-foreground tabular-nums">{row.tasks.toLocaleString()}</td>
                    <td className="px-4 py-3.5 text-[13px] font-medium text-success tabular-nums">{row.successRate}%</td>
                    <td className="px-4 py-3.5 text-[13px] text-muted-foreground tabular-nums">{row.avgLatency}</td>
                    <td className="px-5 py-3.5 w-[200px]">
                      <div className="flex items-center gap-2.5">
                        <ProgressBar value={row.efficiency} color="var(--warning)" />
                        <span className="text-[12px] font-semibold tabular-nums">{row.efficiency}%</span>
                      </div>
                    </td>
                  </tr>)}
              </tbody>
            </table>
          </div>
        </Card> : null}

      {tab === "Client feedback" ? <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          {CLIENT_FEEDBACK_LIST.map((fb) => <Card key={fb.id} className="p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-foreground">{fb.client}</span>
                <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-foreground tabular-nums">
                  <Star className="h-3.5 w-3.5 fill-[#d99720] text-[#d99720]" />
                  {fb.rating}.0
                </span>
              </div>
              <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                {fb.agent} · {fb.date}
              </p>
              <p className="mt-3 text-[13px] leading-relaxed text-[#3b4252]">{fb.comment}</p>
            </Card>)}
        </div> : null}
    </div>;
}
export {
  PerformancePage
};
