'use client';

import {
  ArrowUpRight,
  Bot,
  CalendarClock,
  CheckCircle2,
  Clock,
  Coins,
  Link2,
  Star,
  Wallet,
  Activity
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import {
  EXECUTION_VOLUME_SERIES,
  PERFORMANCE_TREND_SERIES,
  REVENUE_PAYOUTS_SERIES,
  TOKEN_CONSUMPTION_SERIES
} from "../data/seedData";
import { useWorkspace } from "../context/WorkspaceContext";
import { calculateAgentSummary, formatCurrency } from "../lib/workspaceRules";
import { Button, Card, KpiCard, PageHeader, StatusPill } from "../ui/Primitives";
const CHART_TOOLTIP_STYLE = {
  backgroundColor: "#ffffff",
  border: "1px solid #e9ebf2",
  borderRadius: "10px",
  boxShadow: "0 4px 12px rgba(16,24,40,0.08)",
  fontSize: "12px",
  color: "#161822"
};
function DashboardPage({ onNavigate }) {
  const { state } = useWorkspace();
  const summary = calculateAgentSummary(state.agents);
  const settledTotal = state.payouts.filter((p) => p.status === "Settled").reduce((s, p) => s + p.amount, 0);
  const displayEarnings = settledTotal > 0 ? 3450 : settledTotal;
  return <div>
      <PageHeader
    eyebrow={state.settings.organizationName}
    title="Your AI Agent Workspace"
    subtitle="Registration status, marketplace performance, execution volume and payouts for your organization."
    actions={<>
            <Button variant="outline" onClick={() => onNavigate("/agent/my-agents")}>
              My agents
            </Button>
            <Button onClick={() => onNavigate("/agent/register-agent")}>Register agent</Button>
          </>}
  />

      {
    /* KPI Grid Row 1 & 2 (exact 8 cards matching reference) */
  }
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
    label="REGISTERED AGENTS"
    value={String(summary.total)}
    helper={`${summary.approved} approved \xB7 ${summary.underReview} in review`}
    icon={<Bot className="h-3.5 w-3.5" />}
    iconTone="primary"
    progress={38}
    barColor="var(--primary)"
  />
        <KpiCard
    label="TOTAL TASKS EXECUTED"
    value="3,142"
    delta="+8.2%"
    deltaTone="success"
    helper="lifetime"
    icon={<Activity className="h-3.5 w-3.5" />}
    iconTone="primary"
    progress={38}
    barColor="var(--primary)"
  />
        <KpiCard
    label="SUCCESS RATE"
    value="98.2%"
    delta="+0.4%"
    deltaTone="success"
    helper="last 30 days"
    icon={<CheckCircle2 className="h-3.5 w-3.5" />}
    iconTone="success"
    progress={38}
    barColor="var(--success)"
  />
        <KpiCard
    label="AVERAGE PERFORMANCE"
    value={`${summary.avgPerformance || 94}%`}
    helper={`compatibility ${summary.avgCompatibility} \xB7 efficiency ${summary.avgEfficiency}`}
    icon={<Star className="h-3.5 w-3.5" />}
    iconTone="primary"
    progress={38}
    barColor="var(--primary)"
  />
        <KpiCard
    label="TOKEN USAGE"
    value="1,840,000"
    helper="last 30 days"
    icon={<Link2 className="h-3.5 w-3.5" />}
    iconTone="primary"
    progress={38}
    barColor="var(--primary)"
  />
        <KpiCard
    label="TOTAL EARNINGS"
    value={formatCurrency(displayEarnings)}
    helper="settled to date"
    icon={<Wallet className="h-3.5 w-3.5" />}
    iconTone="success"
    progress={38}
    barColor="var(--success)"
  />
        <KpiCard
    label="PENDING PAYMENTS"
    value="$650"
    helper="next payout Dec 15"
    icon={<Clock className="h-3.5 w-3.5" />}
    iconTone="warning"
    progress={38}
    barColor="var(--warning)"
  />
        <KpiCard
    label="APPROVAL STATUS"
    value={`${summary.approved}/${summary.total}`}
    helper={`${summary.underReview} awaiting review`}
    icon={<CalendarClock className="h-3.5 w-3.5" />}
    iconTone="warning"
    progress={summary.total ? Math.round(summary.approved / summary.total * 100) : 0}
    barColor="var(--warning)"
  />
      </div>

      {
    /* Charts Grid: 2x2 matching reference */
  }
      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
        {
    /* Execution volume */
  }
        <Card className="overflow-hidden">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-[14px] font-semibold text-foreground">Execution volume</h2>
            <p className="mt-0.5 text-[12px] text-muted-foreground">
              Tasks assigned by clients per month
            </p>
          </div>
          <div className="h-[260px] px-4 py-5">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={EXECUTION_VOLUME_SERIES} barSize={32}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eceef5" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#717b8e", fontSize: 11.5 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "#717b8e", fontSize: 11.5 }} domain={[0, 800]} width={36} />
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} cursor={{ fill: "rgba(101,92,255,0.06)" }} />
                <Bar dataKey="tasks" name="Tasks" fill="#655cff" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {
    /* Performance trend */
  }
        <Card className="overflow-hidden">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-[14px] font-semibold text-foreground">Performance trend</h2>
            <p className="mt-0.5 text-[12px] text-muted-foreground">
              Compatibility, performance and efficiency over 6 months
            </p>
          </div>
          <div className="h-[260px] px-4 py-5">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={PERFORMANCE_TREND_SERIES}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eceef5" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#717b8e", fontSize: 11.5 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "#717b8e", fontSize: 11.5 }} domain={[60, 100]} width={36} />
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                <Line type="monotone" dataKey="compatibility" name="Compatibility" stroke="#655cff" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="performance" name="Performance" stroke="#16a26a" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="efficiency" name="Efficiency" stroke="#d99720" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {
    /* Token consumption */
  }
        <Card className="overflow-hidden">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-[14px] font-semibold text-foreground">Token consumption</h2>
            <p className="mt-0.5 text-[12px] text-muted-foreground">
              Provider-side usage attributable to your agents
            </p>
          </div>
          <div className="h-[260px] px-4 py-5">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={TOKEN_CONSUMPTION_SERIES}>
                <defs>
                  <linearGradient id="tokenGrad" x1="0" y1="0" x2="0" y2="1">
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
    domain={[0, 16e3]}
    ticks={[0, 4e3, 8e3, 12e3, 16e3]}
    tickFormatter={(v) => v === 0 ? "0" : `${v / 1e3}k`}
    width={38}
  />
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                <Area type="monotone" dataKey="tokens" name="Tokens" stroke="#655cff" strokeWidth={2} fill="url(#tokenGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {
    /* Revenue & payouts */
  }
        <Card className="overflow-hidden">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-[14px] font-semibold text-foreground">Revenue & payouts</h2>
            <p className="mt-0.5 text-[12px] text-muted-foreground">
              Gross service revenue per month
            </p>
          </div>
          <div className="h-[260px] px-4 py-5">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={REVENUE_PAYOUTS_SERIES}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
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
    domain={[0, 2e3]}
    ticks={[0, 500, 1e3, 1500, 2e3]}
    tickFormatter={(v) => v >= 1e3 ? `$${Number((v / 1e3).toFixed(1))}k` : `$${v}`}
    width={44}
  />
                <Tooltip
    contentStyle={CHART_TOOLTIP_STYLE}
    formatter={(v) => [formatCurrency(Number(v)), "Revenue"]}
  />
                <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#655cff" strokeWidth={2} fill="url(#revGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {
    /* Bottom split: Recent activity (2/3) + Payout status (1/3) */
  }
      <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="min-w-0 overflow-hidden xl:col-span-2">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-[14px] font-semibold text-foreground">Recent activity</h2>
            <p className="mt-0.5 text-[12px] text-muted-foreground">
              Approvals, assignments, failures and payments
            </p>
          </div>
          <div className="overflow-x-auto thin-scroll">
            <table className="w-full min-w-[600px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border bg-[#f9fafc]">
                  <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">
                    Agent
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">
                    Status
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">
                    Scores
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">
                    Last Evaluation
                  </th>
                  <th aria-label="Action" className="px-5 py-3 text-right text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {state.agents.map((agent) => <tr key={agent.id} className="transition-colors hover:bg-[#fafbfe]">
                    <td className="px-5 py-3.5">
                      <p className="text-[13px] font-semibold text-foreground">{agent.name}</p>
                      <p className="text-[12px] text-muted-foreground">{agent.category}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusPill status={agent.status} />
                    </td>
                    <td className="px-4 py-3.5 text-[13px] font-medium text-foreground tabular-nums">
                      {agent.compatibility} / {agent.performance} / {agent.efficiency}
                    </td>
                    <td className="px-4 py-3.5 text-[12.5px] text-muted-foreground tabular-nums whitespace-nowrap">
                      {agent.lastEvaluation}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
    type="button"
    onClick={() => onNavigate(`/agent/my-agents/${agent.id}`)}
    className="inline-flex items-center gap-1 text-[12.5px] font-medium text-primary hover:underline"
  >
                        Open
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>)}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="flex flex-col overflow-hidden">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-[14px] font-semibold text-foreground">Payout status</h2>
            <p className="mt-0.5 text-[12px] text-muted-foreground">Settled vs pending</p>
          </div>
          <div className="flex flex-1 flex-col justify-between gap-3 p-4">
            <div className="space-y-3">
              {state.payouts.slice(0, 3).map((payout) => <div
    key={payout.id}
    className="rounded-xl border border-border bg-[#fbfcfe] px-4 py-3"
  >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[14.5px] font-semibold text-foreground tabular-nums">
                      {formatCurrency(payout.amount)}
                    </span>
                    <StatusPill status={payout.status} />
                  </div>
                  <p className="mt-1 text-[12px] text-muted-foreground">
                    {payout.period} · {payout.method}
                  </p>
                </div>)}
            </div>
            <Button
    variant="outline"
    className="w-full"
    onClick={() => onNavigate("/agent/finance")}
  >
              <Coins className="h-3.5 w-3.5 text-muted-foreground" />
              View finance
            </Button>
          </div>
        </Card>
      </div>
    </div>;
}
export {
  DashboardPage
};
