'use client';

import { useState } from "react";
import { Banknote, CalendarClock, CheckCircle2, Download, Landmark, Percent } from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext";
import { formatCurrency } from "../lib/workspaceRules";
import { Button, Card, Field, Input, KpiCard, Modal, PageHeader, Select, StatusPill } from "../ui/Primitives";
const EARNINGS_BY_AGENT = [
  { name: "Claude Business Assistant", executions: 731, gross: 3158, commission: 474, net: 2684 },
  { name: "NeuralWorks Forecast Agent", executions: 468, gross: 1741, commission: 261, net: 1480 }
];
function DeveloperPayoutsPage({ onNavigate }) {
  const { state, requestPayout, pushToast } = useWorkspace();
  const [modalOpen, setModalOpen] = useState(false);
  const [statement, setStatement] = useState(null);
  const [amount, setAmount] = useState("650");
  const [method, setMethod] = useState(state.paymentMethods[0]?.label ?? "Stripe Connect \xB7 \u2022\u20224182");
  const [error, setError] = useState("");
  const handleRequest = (e) => {
    e.preventDefault();
    const num = Number(amount);
    if (Number.isNaN(num) || num <= 0) {
      setError("Enter an amount greater than $0.");
      return;
    }
    requestPayout(num, method);
    pushToast(`Payout of ${formatCurrency(num, 2)} requested`, "success");
    setModalOpen(false);
    setError("");
  };
  return <div>
      <PageHeader
    eyebrow="PAYOUTS"
    title="Developer Earnings"
    subtitle="Accrued revenue, the platform commission and the status of every payout to your organization."
    actions={<>
            <Button variant="outline" onClick={() => onNavigate("/agent/developer-analytics")}>
              Analytics
            </Button>
            <Button onClick={() => setModalOpen(true)}>Request payout</Button>
          </>}
  />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
    label="AVAILABLE NOW"
    value="$3,450.00"
    helper="pending settlement"
    icon={<Banknote className="h-3.5 w-3.5" />}
    iconTone="warning"
    progress={38}
    barColor="var(--warning)"
  />
        <KpiCard
    label="SETTLED TO DATE"
    value="$7,010.00"
    helper="last 4 payouts"
    icon={<CheckCircle2 className="h-3.5 w-3.5" />}
    iconTone="success"
    progress={38}
    barColor="var(--success)"
  />
        <KpiCard
    label="NEXT PAYOUT"
    value="18 Dec 2026"
    helper="monthly schedule"
    icon={<CalendarClock className="h-3.5 w-3.5" />}
    iconTone="primary"
    progress={38}
    barColor="var(--primary)"
  />
        <KpiCard
    label="PLATFORM COMMISSION"
    value="15%"
    helper="of gross revenue"
    icon={<Percent className="h-3.5 w-3.5" />}
    iconTone="primary"
    progress={38}
    barColor="var(--primary)"
  />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="min-w-0 overflow-hidden xl:col-span-2">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-[14px] font-semibold text-foreground">Payout history</h2>
            <p className="mt-0.5 text-[12px] text-muted-foreground">
              Settled, pending and failed transfers
            </p>
          </div>
          <div className="overflow-x-auto thin-scroll">
            <table className="w-full min-w-[660px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border bg-[#f9fafc]">
                  <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Reference</th>
                  <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Period</th>
                  <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Initiated</th>
                  <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Amount</th>
                  <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Method</th>
                  <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Status</th>
                  <th aria-label="Statement" className="px-5 py-3 text-right text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {state.payouts.map((p) => <tr key={p.id} className="hover:bg-[#fafbfe]">
                    <td className="px-5 py-3.5 font-mono text-[12px] font-semibold text-foreground whitespace-nowrap">{p.id}</td>
                    <td className="px-3 py-3.5 text-[12.5px] text-foreground whitespace-nowrap">{p.period}</td>
                    <td className="px-3 py-3.5 text-[12.5px] text-muted-foreground whitespace-nowrap">{p.initiatedDate ?? p.settlementDate}</td>
                    <td className="px-3 py-3.5 text-[13px] font-semibold text-foreground tabular-nums whitespace-nowrap">{formatCurrency(p.amount, 2)}</td>
                    <td className="px-3 py-3.5 text-[12.5px] text-muted-foreground">{p.method}</td>
                    <td className="px-3 py-3.5"><StatusPill status={p.status} /></td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <button
    type="button"
    onClick={() => setStatement(p)}
    className="inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:underline"
  >
                        <Download className="h-3.5 w-3.5" />
                        Statement
                      </button>
                    </td>
                  </tr>)}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-[14px] font-semibold text-foreground">Commission summary</h2>
              <p className="mt-0.5 text-[12px] text-muted-foreground">Last six months</p>
            </div>
            <div className="space-y-3 p-5 text-[12.5px]">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Gross revenue</span>
                <span className="font-semibold text-foreground tabular-nums">$4,899</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Platform commission (15%)</span>
                <span className="font-medium text-destructive tabular-nums">-$735</span>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-3">
                <span className="font-semibold text-foreground">Net earnings</span>
                <span className="font-semibold text-success tabular-nums">$4,164</span>
              </div>
              <div className="rounded-lg bg-[#f6f7fb] px-3.5 py-3 text-[12px] leading-relaxed text-muted-foreground">
                Commission covers payment processing, marketplace placement, evaluation and the security review of each agent.
              </div>
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-[14px] font-semibold text-foreground">Payout method</h2>
              <p className="mt-0.5 text-[12px] text-muted-foreground">Default destination</p>
            </div>
            <div className="p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
                  <Landmark className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold text-foreground">
                    Stripe Connect · ••4182
                  </p>
                  <p className="text-[12px] text-muted-foreground">
                    {state.settings.organizationName} · USD
                  </p>
                </div>
              </div>
              <div className="mt-4 space-y-2 border-t border-border pt-3.5 text-[12.5px]">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Schedule</span>
                  <span className="font-medium text-foreground">Monthly · 18th</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Minimum threshold</span>
                  <span className="font-medium text-foreground tabular-nums">$100.00</span>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <Card className="mt-5 min-w-0 overflow-hidden">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-[14px] font-semibold text-foreground">Earnings by agent</h2>
          <p className="mt-0.5 text-[12px] text-muted-foreground">
            Gross revenue and net payable per published agent
          </p>
        </div>
        <div className="overflow-x-auto thin-scroll">
          <table className="w-full min-w-[560px] border-collapse text-left">
            <thead>
              <tr className="border-b border-border bg-[#f9fafc]">
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Agent</th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Executions</th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Gross</th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Commission</th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Net</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {EARNINGS_BY_AGENT.map((row) => <tr key={row.name} className="hover:bg-[#fafbfe]">
                  <td className="px-5 py-3.5 text-[13px] font-semibold text-foreground">{row.name}</td>
                  <td className="px-4 py-3.5 text-[13px] text-foreground tabular-nums">{row.executions}</td>
                  <td className="px-4 py-3.5 text-[13px] text-foreground tabular-nums">{formatCurrency(row.gross)}</td>
                  <td className="px-4 py-3.5 text-[13px] text-destructive tabular-nums">-{formatCurrency(row.commission)}</td>
                  <td className="px-5 py-3.5 text-[13px] font-semibold text-foreground tabular-nums">{formatCurrency(row.net)}</td>
                </tr>)}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
    open={modalOpen}
    onClose={() => setModalOpen(false)}
    title="Request payout"
    subtitle="Funds settle via your selected payout method within 3–5 business days."
  >
        <form onSubmit={handleRequest} className="space-y-4">
          <Field label="Amount (USD)" error={error}>
            <Input
    type="number"
    min="1"
    step="0.01"
    value={amount}
    onChange={(e) => setAmount(e.target.value)}
  />
          </Field>
          <Field label="Destination method">
            <Select value={method} onChange={(e) => setMethod(e.target.value)}>
              {state.paymentMethods.map((m) => <option key={m.id} value={`${m.label} \xB7 ${m.details.split("\xB7")[0].trim()}`}>
                  {m.label} ({m.details})
                </option>)}
            </Select>
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Submit request</Button>
          </div>
        </form>
      </Modal>

      <Modal
    open={Boolean(statement)}
    onClose={() => setStatement(null)}
    title={statement ? `Payout Statement \xB7 ${statement.id}` : ""}
    subtitle={statement ? `${statement.period} \xB7 ${statement.method}` : ""}
  >
        {statement ? <div className="space-y-4 text-[13px]">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <span className="text-muted-foreground">Status</span>
              <StatusPill status={statement.status} />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Gross revenue</span>
                <span className="font-medium text-foreground tabular-nums">{formatCurrency(statement.grossAmount, 2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Platform commission (15%)</span>
                <span className="text-destructive tabular-nums">-{formatCurrency(statement.commission, 2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Processing fee</span>
                <span className="text-muted-foreground tabular-nums">{formatCurrency(statement.processingFee, 2)}</span>
              </div>
              <div className="flex justify-between border-t border-border pt-2.5 font-semibold">
                <span className="text-foreground">Net transfer</span>
                <span className="text-foreground tabular-nums">{formatCurrency(statement.amount, 2)}</span>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setStatement(null)}>Close</Button>
              <Button
    onClick={() => {
      pushToast(`Downloaded statement ${statement.id}`, "success");
      setStatement(null);
    }}
  >
                <Download className="h-3.5 w-3.5" />
                Download PDF
              </Button>
            </div>
          </div> : null}
      </Modal>
    </div>;
}
export {
  DeveloperPayoutsPage
};
