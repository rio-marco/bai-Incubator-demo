'use client';

import { useState } from "react";
import { Download } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { MODEL_TOKEN_USAGE, TOKEN_USAGE_MONTHLY_MILLIONS } from "../data/seedData";
import { useWorkspace } from "../context/WorkspaceContext";
import { toCsv } from "../lib/workspaceRules";
import { Button, Card, Field, Input, KpiCard, Modal, PageHeader, StatusPill } from "../ui/Primitives";
const TOOLTIP_STYLE = {
  backgroundColor: "#ffffff",
  border: "1px solid #e9ebf2",
  borderRadius: "10px",
  boxShadow: "0 4px 12px rgba(16,24,40,0.08)",
  fontSize: "12px"
};
function TokenUsagePage() {
  const { state, updateSettings, pushToast } = useWorkspace();
  const [limitsOpen, setLimitsOpen] = useState(false);
  const [maxTokens, setMaxTokens] = useState(String(state.settings.maxTokensPerTask));
  const [maxConcurrent, setMaxConcurrent] = useState(String(state.settings.maxConcurrentExecutions));
  const [monthlyCap, setMonthlyCap] = useState(String(state.settings.monthlyBudgetCap));
  const openLimitsModal = () => {
    setMaxTokens(String(state.settings.maxTokensPerTask));
    setMaxConcurrent(String(state.settings.maxConcurrentExecutions));
    setMonthlyCap(String(state.settings.monthlyBudgetCap));
    setLimitsOpen(true);
  };
  const saveLimits = (e) => {
    e.preventDefault();
    updateSettings({
      maxTokensPerTask: Math.max(1e3, Number(maxTokens) || 16e3),
      maxConcurrentExecutions: Math.max(1, Number(maxConcurrent) || 24),
      monthlyBudgetCap: Math.max(1e5, Number(monthlyCap) || 3e6)
    });
    setLimitsOpen(false);
    pushToast("Service limits updated", "success");
  };
  const handleExport = () => {
    const csv = toCsv(
      ["Task", "Agent", "Input Tokens", "Output Tokens", "Status", "Date"],
      state.tasks.map((t) => [t.id, t.agentName, t.inputTokens, t.outputTokens, t.status, t.dateShort])
    );
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bai-token-usage.csv";
    a.click();
    URL.revokeObjectURL(url);
    pushToast("Token usage CSV exported", "success");
  };
  return <div>
      <PageHeader
    eyebrow="OBSERVABILITY"
    title="Token & Usage Management"
    subtitle="Provider-side consumption, allocated execution budgets and actual usage per task and model."
  />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
    label="PROVIDER CONSUMPTION"
    value="1,840,000"
    helper="tokens last 30 days"
    progress={38}
    barColor="var(--primary)"
  />
        <KpiCard
    label="ALLOCATED BUDGET"
    value="2,400,000"
    helper="from BAI allocation"
    progress={38}
    barColor="var(--success)"
  />
        <KpiCard
    label="FAILED EXECUTION USAGE"
    value="42,000"
    helper="2.3% of total"
    progress={38}
    barColor="var(--warning)"
  />
        <KpiCard
    label="EFFICIENCY SCORE"
    value="91%"
    helper="tokens vs. complexity"
    progress={38}
    barColor="var(--success)"
  />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="min-w-0 overflow-hidden">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-[14px] font-semibold text-foreground">Consumption trend</h2>
            <p className="mt-0.5 text-[12px] text-muted-foreground">
              Tokens per month (millions)
            </p>
          </div>
          <div className="h-[260px] px-4 py-5">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={TOKEN_USAGE_MONTHLY_MILLIONS}>
                <defs>
                  <linearGradient id="tuGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#655cff" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#655cff" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eceef5" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#717b8e", fontSize: 11.5 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "#717b8e", fontSize: 11.5 }} domain={[0, 16]} ticks={[0, 4, 8, 12, 16]} width={32} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Area type="monotone" dataKey="millions" name="Tokens (M)" stroke="#655cff" strokeWidth={2} fill="url(#tuGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="min-w-0 overflow-hidden">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-[14px] font-semibold text-foreground">Usage by model</h2>
            <p className="mt-0.5 text-[12px] text-muted-foreground">
              Tokens attributed per model
            </p>
          </div>
          <div className="h-[260px] px-4 py-5">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MODEL_TOKEN_USAGE} layout="vertical" barSize={20}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#eceef5" />
                <XAxis
    type="number"
    axisLine={false}
    tickLine={false}
    tick={{ fill: "#717b8e", fontSize: 11.5 }}
    domain={[0, 6e5]}
    ticks={[0, 15e4, 3e5, 45e4, 6e5]}
    tickFormatter={(v) => v === 0 ? "0" : `${v / 1e3}k`}
  />
                <YAxis
    type="category"
    dataKey="model"
    axisLine={false}
    tickLine={false}
    tick={{ fill: "#4a5263", fontSize: 11.5 }}
    width={106}
  />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Bar dataKey="tokens" name="Tokens" fill="#655cff" radius={[0, 5, 5, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card className="mt-5 min-w-0 overflow-hidden">
        <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
          <div>
            <h2 className="text-[14px] font-semibold text-foreground">Usage by task</h2>
            <p className="mt-0.5 text-[12px] text-muted-foreground">
              Consumption and reported service charge
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="h-3.5 w-3.5" />
            Export
          </Button>
        </div>
        <div className="overflow-x-auto thin-scroll">
          <table className="w-full min-w-[660px] border-collapse text-left">
            <thead>
              <tr className="border-b border-border bg-[#f9fafc]">
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Task</th>
                <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Agent</th>
                <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Input</th>
                <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Output</th>
                <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Status</th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {state.tasks.slice(0, 3).map((t) => <tr key={t.id} className="hover:bg-[#fafbfe]">
                  <td className="px-5 py-3.5 font-mono text-[12.5px] font-semibold text-muted-foreground">{t.id}</td>
                  <td className="px-3 py-3.5 text-[13px] font-medium text-foreground">{t.agentName}</td>
                  <td className="px-3 py-3.5 text-[13px] text-foreground tabular-nums">{t.inputTokens.toLocaleString()}</td>
                  <td className="px-3 py-3.5 text-[13px] text-foreground tabular-nums">{t.outputTokens.toLocaleString()}</td>
                  <td className="px-3 py-3.5"><StatusPill status={t.status} /></td>
                  <td className="px-5 py-3.5 text-[12.5px] text-muted-foreground tabular-nums whitespace-nowrap">{t.dateShort}</td>
                </tr>)}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="mt-5 overflow-hidden">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-[14px] font-semibold text-foreground">Service limits</h2>
          <p className="mt-0.5 text-[12px] text-muted-foreground">
            Configured by your organization where supported
          </p>
        </div>
        <div className="p-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-border px-4 py-3.5">
              <p className="text-[10.5px] font-medium uppercase tracking-[0.055em] text-muted-foreground">
                MAX TOKENS PER TASK
              </p>
              <p className="mt-1.5 text-[14px] font-semibold text-foreground tabular-nums">
                {state.settings.maxTokensPerTask.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-border px-4 py-3.5">
              <p className="text-[10.5px] font-medium uppercase tracking-[0.055em] text-muted-foreground">
                MAX CONCURRENT EXECUTIONS
              </p>
              <p className="mt-1.5 text-[14px] font-semibold text-foreground tabular-nums">
                {state.settings.maxConcurrentExecutions}
              </p>
            </div>
            <div className="rounded-xl border border-border px-4 py-3.5">
              <p className="text-[10.5px] font-medium uppercase tracking-[0.055em] text-muted-foreground">
                MONTHLY BUDGET CAP
              </p>
              <p className="mt-1.5 text-[14px] font-semibold text-foreground tabular-nums">
                {state.settings.monthlyBudgetCap.toLocaleString()} tokens
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" className="mt-4" onClick={openLimitsModal}>
            Update limits
          </Button>
        </div>
      </Card>

      <Modal
    open={limitsOpen}
    onClose={() => setLimitsOpen(false)}
    title="Update service limits"
    subtitle="Adjust execution caps applied to your provider agents."
  >
        <form onSubmit={saveLimits} className="space-y-4">
          <Field label="Max tokens per task">
            <Input type="number" min={1e3} value={maxTokens} onChange={(e) => setMaxTokens(e.target.value)} />
          </Field>
          <Field label="Max concurrent executions">
            <Input type="number" min={1} value={maxConcurrent} onChange={(e) => setMaxConcurrent(e.target.value)} />
          </Field>
          <Field label="Monthly budget cap (tokens)">
            <Input type="number" min={1e5} value={monthlyCap} onChange={(e) => setMonthlyCap(e.target.value)} />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setLimitsOpen(false)}>Cancel</Button>
            <Button type="submit">Save limits</Button>
          </div>
        </form>
      </Modal>
    </div>;
}
export {
  TokenUsagePage
};
