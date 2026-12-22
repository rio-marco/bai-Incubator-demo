'use client';

import { useState } from "react";
import { Download } from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext";
import { calculateInvoiceSummary, formatCurrency, toCsv } from "../lib/workspaceRules";
import { Button, Card, Field, Input, KpiCard, Modal, PageHeader, StatusPill } from "../ui/Primitives";
function InvoicesPage() {
  const { state, updateSettings, pushToast } = useWorkspace();
  const summary = calculateInvoiceSummary(state.invoices);
  const [editOpen, setEditOpen] = useState(false);
  const [entity, setEntity] = useState(state.settings.billingEntity);
  const [email, setEmail] = useState(state.settings.billingEmail);
  const [taxId, setTaxId] = useState(state.settings.taxId);
  const [address, setAddress] = useState(state.settings.billingAddress);
  const openEdit = () => {
    setEntity(state.settings.billingEntity);
    setEmail(state.settings.billingEmail);
    setTaxId(state.settings.taxId);
    setAddress(state.settings.billingAddress);
    setEditOpen(true);
  };
  const saveBilling = (e) => {
    e.preventDefault();
    updateSettings({
      billingEntity: entity.trim() || state.settings.billingEntity,
      billingEmail: email.trim() || state.settings.billingEmail,
      taxId: taxId.trim() || state.settings.taxId,
      billingAddress: address.trim() || state.settings.billingAddress
    });
    setEditOpen(false);
    pushToast("Billing details updated", "success");
  };
  const exportAll = () => {
    const csv = toCsv(
      ["Invoice", "Period", "Gross", "Commission", "Net Amount", "Issued", "Status"],
      state.invoices.map((i) => [
        i.id,
        i.period,
        i.grossAmount.toFixed(2),
        i.commission.toFixed(2),
        i.netAmount.toFixed(2),
        i.issuedDate,
        i.status
      ])
    );
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bai-invoices-2026.csv";
    a.click();
    URL.revokeObjectURL(url);
    pushToast("Exported all invoices to CSV", "success");
  };
  const downloadInvoice = (inv) => {
    const content = [
      `BAI Incubator \u2014 Settlement Invoice ${inv.id}`,
      `Organization: ${state.settings.billingEntity}`,
      `Tax ID: ${state.settings.taxId}`,
      `Period: ${inv.period}`,
      `Issued: ${inv.issuedDate}`,
      `Status: ${inv.status}`,
      `----------------------------------------`,
      `Gross revenue: ${formatCurrency(inv.grossAmount, 2)}`,
      `Platform commission (15%): -${formatCurrency(inv.commission, 2)}`,
      `Net payable: ${formatCurrency(inv.netAmount, 2)}`
    ].join("\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${inv.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast(`Downloaded ${inv.id}`, "success");
  };
  return <div>
      <PageHeader
    eyebrow="BUSINESS"
    title="Invoices"
    subtitle="Platform invoices for service revenue, commission and settlement."
    actions={<Button variant="outline" onClick={exportAll}>
            <Download className="h-3.5 w-3.5" />
            Export all
          </Button>}
  />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <KpiCard
    label="OUTSTANDING"
    value={formatCurrency(summary.outstandingAmount)}
    helper={`${summary.outstandingCount} invoice`}
    progress={28}
    barColor="var(--warning)"
  />
        <KpiCard
    label="PAID THIS YEAR"
    value={formatCurrency(summary.paidAmount)}
    helper={`${summary.paidCount} invoices`}
    progress={38}
    barColor="var(--success)"
  />
        <KpiCard
    label="COMMISSION PAID"
    value={formatCurrency(summary.commissionPaid)}
    helper="15% average"
    progress={35}
    barColor="var(--primary)"
  />
      </div>

      <Card className="mt-5 min-w-0 overflow-hidden">
        <div className="overflow-x-auto thin-scroll">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead>
              <tr className="border-b border-border bg-[#f9fafc]">
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Invoice</th>
                <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Period</th>
                <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Net Amount</th>
                <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Issued</th>
                <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Status</th>
                <th aria-label="Download" className="px-5 py-3 text-right text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {state.invoices.slice(0, 5).map((inv) => <tr key={inv.id} className="hover:bg-[#fafbfe]">
                  <td className="px-5 py-3.5 font-mono text-[12px] font-semibold text-muted-foreground">{inv.id}</td>
                  <td className="px-3 py-3.5 text-[13px] font-medium text-foreground">{inv.period}</td>
                  <td className="px-3 py-3.5 text-[13px] font-semibold text-foreground tabular-nums">{formatCurrency(inv.netAmount)}</td>
                  <td className="px-3 py-3.5 text-[12.5px] text-muted-foreground tabular-nums">{inv.issuedDate}</td>
                  <td className="px-3 py-3.5"><StatusPill status={inv.status} /></td>
                  <td className="px-5 py-3.5 text-right">
                    <button
    type="button"
    onClick={() => downloadInvoice(inv)}
    className="text-[12.5px] font-medium text-primary hover:underline"
  >
                      Download
                    </button>
                  </td>
                </tr>)}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="mt-5 overflow-hidden">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-[14px] font-semibold text-foreground">Billing details</h2>
          <p className="mt-0.5 text-[12px] text-muted-foreground">Used on every invoice</p>
        </div>
        <div className="p-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-border px-4 py-3.5">
              <p className="text-[10.5px] font-medium uppercase tracking-[0.055em] text-muted-foreground">LEGAL ENTITY</p>
              <p className="mt-1.5 text-[13.5px] font-semibold text-foreground">{state.settings.billingEntity}</p>
            </div>
            <div className="rounded-xl border border-border px-4 py-3.5">
              <p className="text-[10.5px] font-medium uppercase tracking-[0.055em] text-muted-foreground">BILLING EMAIL</p>
              <p className="mt-1.5 text-[13.5px] font-semibold text-foreground">{state.settings.billingEmail}</p>
            </div>
            <div className="rounded-xl border border-border px-4 py-3.5">
              <p className="text-[10.5px] font-medium uppercase tracking-[0.055em] text-muted-foreground">TAX ID</p>
              <p className="mt-1.5 text-[13.5px] font-semibold text-foreground">{state.settings.taxId}</p>
            </div>
            <div className="rounded-xl border border-border px-4 py-3.5">
              <p className="text-[10.5px] font-medium uppercase tracking-[0.055em] text-muted-foreground">ADDRESS</p>
              <p className="mt-1.5 text-[13.5px] font-semibold text-foreground">{state.settings.billingAddress}</p>
            </div>
          </div>
          <Button variant="outline" size="sm" className="mt-4" onClick={openEdit}>
            Edit details
          </Button>
        </div>
      </Card>

      <Modal
    open={editOpen}
    onClose={() => setEditOpen(false)}
    title="Edit billing details"
    subtitle="Displayed on generated settlement invoices."
  >
        <form onSubmit={saveBilling} className="space-y-4">
          <Field label="Legal entity">
            <Input value={entity} onChange={(e) => setEntity(e.target.value)} required />
          </Field>
          <Field label="Billing email">
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </Field>
          <Field label="Tax ID">
            <Input value={taxId} onChange={(e) => setTaxId(e.target.value)} required />
          </Field>
          <Field label="Address">
            <Input value={address} onChange={(e) => setAddress(e.target.value)} required />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button type="submit">Save details</Button>
          </div>
        </form>
      </Modal>
    </div>;
}
export {
  InvoicesPage
};
