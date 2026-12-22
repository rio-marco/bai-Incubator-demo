'use client';

import { useState } from "react";
import { ArrowDownRight, Clock, Wallet } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { REVENUE_PAYOUTS_SERIES } from "../data/seedData";
import { useWorkspace } from "../context/WorkspaceContext";
import { formatCurrency } from "../lib/workspaceRules";
import { Button, Card, Field, Input, KpiCard, Modal, PageHeader, StatusPill } from "../ui/Primitives";
const TOOLTIP_STYLE = {
  backgroundColor: "#ffffff",
  border: "1px solid #e9ebf2",
  borderRadius: "10px",
  boxShadow: "0 4px 12px rgba(16,24,40,0.08)",
  fontSize: "12px"
};
function FinancePage() {
  const { state, requestPayout, pushToast } = useWorkspace();
  const [reqOpen, setReqOpen] = useState(false);
  const [amount, setAmount] = useState("650");
  const [statement, setStatement] = useState(null);
  const handleRequest = (e) => {
    e.preventDefault();
    const num = Number(amount);
    if (Number.isNaN(num) || num <= 0) return;
    requestPayout(num, "Stripe Connect \xB7 \u2022\u20224182");
    pushToast(`Payout request of ${formatCurrency(num, 2)} submitted`, "success");
    setReqOpen(false);
  };
  return <div>
      <PageHeader
    eyebrow="BUSINESS"
    title="Finance & Payouts"
    subtitle="Settled earnings are separated from pending amounts and estimates. Platform commission is shown on every transaction."
    actions={<Button onClick={() => setReqOpen(true)}>Request payout</Button>}
  />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
    label="TOTAL EARNINGS"
    value="$3,450"
    helper="settled to date"
    icon={<Wallet className="h-3.5 w-3.5" />}
    iconTone="success"
    progress={38}
    barColor="var(--success)"
  />
        <KpiCard
    label="PENDING PAYOUT"
    value="$650"
    helper="next settlement Dec 15"
    icon={<Clock className="h-3.5 w-3.5" />}
    iconTone="warning"
    progress={38}
    barColor="var(--warning)"
  />
        <KpiCard
    label="PLATFORM COMMISSION"
    value="$517.50"
    helper="15% of gross service"
    icon={<ArrowDownRight className="h-3.5 w-3.5" />}
    iconTone="primary"
    progress={38}
    barColor="var(--primary)"
  />
        <KpiCard
    label="REFUND ADJUSTMENTS"
    value="$0.00"
    helper="no adjustments"
    icon={<Wallet className="h-3.5 w-3.5" />}
    iconTone="primary"
    progress={38}
    barColor="var(--primary)"
  />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="overflow-hidden xl:col-span-2">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-[14px] font-semibold text-foreground">Revenue trend</h2>
            <p className="mt-0.5 text-[12px] text-muted-foreground">Gross service revenue per month</p>
          </div>
          <div className="h-[270px] px-4 py-5">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={REVENUE_PAYOUTS_SERIES}>
                <defs>
                  <linearGradient id="finGrad" x1="0" y1="0" x2="0" y2="1">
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
    domain={[0, 3e3]}
    ticks={[0, 650, 1e3, 2e3, 3e3]}
    tickFormatter={(v) => v >= 1e3 ? `$${Math.round(v / 1e3)}k` : `$${v}`}
    width={42}
  />
                <Tooltip
    contentStyle={TOOLTIP_STYLE}
    formatter={(v) => [formatCurrency(Number(v)), "Revenue"]}
  />
                <Area type="monotone" dataKey="revenue" stroke="#655cff" strokeWidth={2} fill="url(#finGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="overflow-hidden">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-[14px] font-semibold text-foreground">Settlement summary</h2>
          </div>
          <dl className="divide-y divide-border px-5 text-[13px]">
            <div className="flex items-center justify-between py-3.5">
              <dt className="text-muted-foreground">Gross service revenue</dt>
              <dd className="font-semibold text-foreground tabular-nums">$4,067.50</dd>
            </div>
            <div className="flex items-center justify-between py-3.5">
              <dt className="text-muted-foreground">Platform commission (15%)</dt>
              <dd className="font-semibold text-foreground tabular-nums">-$610.13</dd>
            </div>
            <div className="flex items-center justify-between py-3.5">
              <dt className="text-muted-foreground">Processing fees</dt>
              <dd className="font-semibold text-foreground tabular-nums">-$7.37</dd>
            </div>
            <div className="flex items-center justify-between py-3.5">
              <dt className="font-semibold text-foreground">Net payable</dt>
              <dd className="font-semibold text-foreground tabular-nums">$3,450.00</dd>
            </div>
          </dl>
          <p className="px-5 pb-5 pt-2 text-[12px] leading-relaxed text-muted-foreground">
            Estimates are not settled payments. Only the &ldquo;settled&rdquo; column counts as received funds.
          </p>
        </Card>
      </div>

      <Card className="mt-5 overflow-hidden">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-[14px] font-semibold text-foreground">Payout history</h2>
          <p className="mt-0.5 text-[12px] text-muted-foreground">Settlements and their current state</p>
        </div>
        <div className="overflow-x-auto thin-scroll">
          <table className="w-full min-w-[700px] border-collapse text-left">
            <thead>
              <tr className="border-b border-border bg-[#f9fafc]">
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Payout</th>
                <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Period</th>
                <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Amount</th>
                <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Method</th>
                <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Status</th>
                <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Settlement</th>
                <th aria-label="Statement" className="px-5 py-3 text-right text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {state.payouts.map((p) => <tr key={p.id} className="hover:bg-[#fafbfe]">
                  <td className="px-5 py-3.5 font-mono text-[12.5px] font-semibold text-foreground">{p.id}</td>
                  <td className="px-3 py-3.5 text-[13px] font-medium text-foreground">{p.period}</td>
                  <td className="px-3 py-3.5 text-[13px] font-semibold text-foreground tabular-nums">{formatCurrency(p.amount)}</td>
                  <td className="px-3 py-3.5 text-[12.5px] text-muted-foreground">{p.method}</td>
                  <td className="px-3 py-3.5"><StatusPill status={p.status} /></td>
                  <td className="px-3 py-3.5 text-[12.5px] text-muted-foreground">{p.settlementDate}</td>
                  <td className="px-5 py-3.5 text-right">
                    <button
    type="button"
    onClick={() => setStatement(p)}
    className="text-[12.5px] font-medium text-primary hover:underline"
  >
                      Statement
                    </button>
                  </td>
                </tr>)}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={reqOpen} onClose={() => setReqOpen(false)} title="Request payout" subtitle="Queue a payout to Stripe Connect · ••4182">
        <form onSubmit={handleRequest} className="space-y-4">
          <Field label="Payout amount (USD)">
            <Input type="number" min="1" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </Field>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setReqOpen(false)}>Cancel</Button>
            <Button type="submit">Confirm request</Button>
          </div>
        </form>
      </Modal>

      <Modal
    open={Boolean(statement)}
    onClose={() => setStatement(null)}
    title={statement ? `Settlement Statement \u2014 ${statement.id}` : ""}
    subtitle={statement?.period}
  >
        {statement ? <dl className="divide-y divide-border text-[13px]">
            <div className="flex justify-between py-2.5"><dt className="text-muted-foreground">Gross service revenue</dt><dd className="font-medium tabular-nums">{formatCurrency(statement.grossAmount, 2)}</dd></div>
            <div className="flex justify-between py-2.5"><dt className="text-muted-foreground">Platform commission (15%)</dt><dd className="font-medium tabular-nums">-{formatCurrency(statement.commission, 2)}</dd></div>
            <div className="flex justify-between py-2.5"><dt className="text-muted-foreground">Processing fee</dt><dd className="font-medium tabular-nums">-{formatCurrency(statement.processingFee, 2)}</dd></div>
            <div className="flex justify-between py-2.5"><dt className="font-semibold text-foreground">Net payout</dt><dd className="font-semibold text-foreground tabular-nums">{formatCurrency(statement.amount, 2)}</dd></div>
          </dl> : null}
      </Modal>
    </div>;
}
export {
  FinancePage
};
