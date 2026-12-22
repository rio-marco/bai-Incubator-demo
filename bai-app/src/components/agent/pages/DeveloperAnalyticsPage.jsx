'use client';

import { Activity, Coins, Star, Zap } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import {
  ANALYTICS_REVENUE_SERIES,
  CLIENT_SATISFACTION_SERIES,
  EXECUTION_VOLUME_SERIES
} from "../data/seedData";
import { useWorkspace } from "../context/WorkspaceContext";
import { formatCurrency } from "../lib/workspaceRules";
import { Button, Card, KpiCard, PageHeader, ProgressBar } from "../ui/Primitives";
const TOOLTIP_STYLE = {
  backgroundColor: "#ffffff",
  border: "1px solid #e9ebf2",
  borderRadius: "10px",
  boxShadow: "0 4px 12px rgba(16,24,40,0.08)",
  fontSize: "12px"
};
function DeveloperAnalyticsPage({ onNavigate }) {
  const { state } = useWorkspace();
  const approvedAgents = state.agents.filter((a) => a.status === "Approved");
  const displayAgents = approvedAgents.length > 0 ? approvedAgents : state.agents;
  return <div>
      <PageHeader
    eyebrow="DEVELOPER ANALYTICS"
    title="How your agents perform"
    subtitle="Usage, revenue and satisfaction for every published agent. Figures cover the last six months."
    actions={<Button variant="outline" onClick={() => onNavigate("/agent/developer-payouts")}>
            View payouts
          </Button>}
  />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
    label="EXECUTIONS"
    value="1,199"
    helper="last 6 months"
    icon={<Activity className="h-3.5 w-3.5" />}
    iconTone="primary"
    progress={38}
  />
        <KpiCard
    label="TOKENS CONSUMED"
    value="12M"
    helper="billed to client credits"
    icon={<Zap className="h-3.5 w-3.5" />}
    iconTone="primary"
    progress={42}
  />
        <KpiCard
    label="GROSS REVENUE"
    value="$1,735"
    helper="before 15% commission"
    icon={<Coins className="h-3.5 w-3.5" />}
    iconTone="success"
    progress={38}
    barColor="var(--success)"
  />
        <KpiCard
    label="SATISFACTION"
    value="4.9 / 5"
    helper="718 client ratings"
    icon={<Star className="h-3.5 w-3.5" />}
    iconTone="warning"
    progress={46}
    barColor="var(--warning)"
  />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="min-w-0 overflow-hidden xl:col-span-2">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-[14px] font-semibold text-foreground">Execution volume</h2>
            <p className="mt-0.5 text-[12px] text-muted-foreground">
              Monthly task runs across your agents
            </p>
          </div>
          <div className="h-[260px] px-4 py-5">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={EXECUTION_VOLUME_SERIES} barSize={32}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eceef5" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#717b8e", fontSize: 11.5 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "#717b8e", fontSize: 11.5 }} domain={[0, 800]} width={36} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Bar dataKey="tasks" name="Tasks" fill="#655cff" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="min-w-0 overflow-hidden">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-[14px] font-semibold text-foreground">Revenue trend</h2>
            <p className="mt-0.5 text-[12px] text-muted-foreground">
              Net of platform commission
            </p>
          </div>
          <div className="h-[260px] px-4 py-5">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ANALYTICS_REVENUE_SERIES}>
                <defs>
                  <linearGradient id="anaRevGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#655cff" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#655cff" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eceef5" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#717b8e", fontSize: 11.5 }} />
                <YAxis
    axisLine={false}
    tickLine={false}
    tick={{ fill: "#717b8e", fontSize: 11.5 }}
    domain={[0, 4e3]}
    ticks={[0, 950, 2e3, 3e3, 4e3]}
    tickFormatter={(v) => v >= 1e3 ? `$${Math.round(v / 1e3)}k` : `$${v}`}
    width={42}
  />
                <Tooltip
    contentStyle={TOOLTIP_STYLE}
    formatter={(v) => [formatCurrency(Number(v)), "Net Revenue"]}
  />
                <Area type="monotone" dataKey="revenue" stroke="#655cff" strokeWidth={2} fill="url(#anaRevGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="min-w-0 overflow-hidden xl:col-span-2">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-[14px] font-semibold text-foreground">Per-agent performance</h2>
            <p className="mt-0.5 text-[12px] text-muted-foreground">
              Usage, revenue and client rating
            </p>
          </div>
          <div className="overflow-x-auto thin-scroll">
            <table className="w-full min-w-[620px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border bg-[#f9fafc]">
                  <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Agent</th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Executions</th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Tokens</th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Revenue</th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Rating</th>
                  <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Performance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {displayAgents.map((agent) => <tr key={agent.id} className="hover:bg-[#fafbfe]">
                    <td className="px-5 py-3.5">
                      <p className="text-[13px] font-semibold text-foreground">{agent.name}</p>
                      <p className="text-[12px] text-muted-foreground">{agent.category}</p>
                    </td>
                    <td className="px-4 py-3.5 text-[13px] text-foreground tabular-nums">
                      {agent.executions.toLocaleString()}
                    </td>
                    <td className="px-4 py-3.5 text-[13px] text-muted-foreground tabular-nums">
                      {agent.tokensTotalLabel}
                    </td>
                    <td className="px-4 py-3.5 text-[13px] font-medium text-foreground tabular-nums">
                      {formatCurrency(agent.revenue)}
                    </td>
                    <td className="px-4 py-3.5 text-[13px] font-medium text-foreground tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 fill-[#d99720] text-[#d99720]" />
                        {agent.rating ? agent.rating.toFixed(1) : "\u2014"}
                      </span>
                    </td>
                    <td className="w-[180px] px-5 py-3.5">
                      <div className="mb-1 flex items-center justify-between text-[12px]">
                        <span className="text-muted-foreground">Score</span>
                        <span className="font-semibold text-foreground tabular-nums">{agent.performance}%</span>
                      </div>
                      <ProgressBar value={agent.performance} color="var(--success)" />
                    </td>
                  </tr>)}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="flex min-w-0 flex-col overflow-hidden">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-[14px] font-semibold text-foreground">Client satisfaction</h2>
            <p className="mt-0.5 text-[12px] text-muted-foreground">
              718 ratings · 96% positive
            </p>
          </div>
          <div className="h-[210px] px-4 pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={CLIENT_SATISFACTION_SERIES} layout="vertical" barSize={16}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#eceef5" />
                <XAxis
    type="number"
    axisLine={false}
    tickLine={false}
    domain={[0, 600]}
    ticks={[0, 150, 300, 450, 600]}
    tick={{ fill: "#717b8e", fontSize: 11 }}
  />
                <YAxis
    type="category"
    dataKey="stars"
    axisLine={false}
    tickLine={false}
    tick={{ fill: "#4a5263", fontSize: 11.5 }}
    width={54}
  />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Bar dataKey="count" name="Ratings" radius={[0, 4, 4, 0]}>
                  {CLIENT_SATISFACTION_SERIES.map((entry) => <Cell key={entry.stars} fill={entry.fill} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-auto space-y-2 border-t border-border px-5 py-4 text-[12.5px]">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Average response rating</span>
              <span className="font-semibold text-foreground tabular-nums">4.9 / 5</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Would recommend</span>
              <span className="font-semibold text-success tabular-nums">94%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Median first response</span>
              <span className="font-semibold text-foreground tabular-nums">1.4 s</span>
            </div>
          </div>
        </Card>
      </div>
    </div>;
}
export {
  DeveloperAnalyticsPage
};
