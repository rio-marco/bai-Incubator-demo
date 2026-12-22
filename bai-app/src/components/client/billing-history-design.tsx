"use client";

import { useMemo, useState } from "react";
import {
  Wallet, CreditCard, Sparkles, Download, Search,
  CheckCircle2, Clock, AlertCircle
} from "lucide-react";

type Invoice = {
  id: string;
  description: string;
  date: string;
  amount: number;
  status: "Paid" | "Pending";
  method: string;
};

const initialInvoices: Invoice[] = [
  { id: "INV-2026-12", date: "Dec 1, 2026", description: "Private Server — Professional (Dec)", amount: 249, status: "Paid", method: "Visa •••• 4242" },
  { id: "INV-2026-11C", date: "Nov 18, 2026", description: "BAI Credit Pack — 250,000 credits", amount: 215, status: "Paid", method: "Visa •••• 4242" },
  { id: "INV-2026-11", date: "Nov 1, 2026", description: "Private Server — Professional (Nov)", amount: 249, status: "Paid", method: "Visa •••• 4242" },
  { id: "INV-2026-10", date: "Oct 1, 2026", description: "Private Server — Professional (Oct)", amount: 249, status: "Paid", method: "Mastercard •••• 8819" },
];

const money = (amount: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);

function Kpi({ label, value, sub, icon: Icon, color, bg, pct }: {
  label: string; value: string; sub: string;
  icon: React.ElementType; color: string; bg: string; pct: number;
}) {
  return (
    <div className="rounded-xl border border-[#e9ebf1] bg-white p-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[10px] font-semibold tracking-[.07em] text-[#717a8e]">{label}</p>
          <p className="mt-2 text-[23px] font-semibold tracking-tight text-[#161822]">{value}</p>
          <p className="mt-1 text-[11px] text-[#9299a9]">{sub}</p>
        </div>
        <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${bg}`}>
          <Icon size={17} className={color} />
        </span>
      </div>
      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#f0f1f6]">
        <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: color.includes("violet") ? "#645cff" : color.includes("green") ? "#16a26a" : color.includes("amber") ? "#da9620" : "#645cff" }} />
      </div>
    </div>
  );
}

export default function BillingHistoryDesign() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [notice, setNotice] = useState("");

  const invoices = initialInvoices;
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return invoices.filter((invoice) => {
      if (statusFilter !== "All" && invoice.status !== statusFilter) return false;
      return !query || [invoice.id, invoice.description, invoice.method]
        .some((value) => value.toLowerCase().includes(query));
    });
  }, [invoices, search, statusFilter]);

  const totalSpend = invoices.reduce((sum, invoice) => sum + invoice.amount, 0);
  const outstanding = invoices
    .filter((invoice) => invoice.status !== "Paid")
    .reduce((sum, invoice) => sum + invoice.amount, 0);

  const exportCsv = () => {
    const rows = [
      ["Invoice", "Description", "Date", "Amount (USD)", "Status", "Method"],
      ...filtered.map((invoice) => [
        invoice.id, invoice.description, invoice.date,
        invoice.amount.toFixed(2), invoice.status, invoice.method,
      ]),
    ];
    const csv = rows.map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "bai-invoice-history.csv";
    link.click();
    URL.revokeObjectURL(url);
    setNotice(`Exported ${filtered.length} invoices.`);
  };

  const downloadReceipt = (invoice: Invoice) => {
    const content = [
      `Invoice: ${invoice.id}`, `Date: ${invoice.date}`,
      `Description: ${invoice.description}`, `Amount: ${money(invoice.amount)}`,
      `Status: ${invoice.status}`, `Method: ${invoice.method}`,
    ].join("\n");
    const url = URL.createObjectURL(new Blob([content], { type: "text/plain" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${invoice.id}-summary.txt`;
    link.click();
    URL.revokeObjectURL(url);
    setNotice(`Receipt downloaded: ${invoice.id}`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#717a8e]">BILLING</p>
          <h1 className="mt-1 text-[27px] font-semibold leading-tight tracking-[-0.025em] text-[#161822]">Billing History</h1>
          <p className="mt-1 text-[13.5px] text-[#717a8e]">
            Your invoices, payment methods and total spend across AI tasks, credits and infrastructure.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={exportCsv} className="inline-flex items-center gap-1.5 rounded-lg border border-[#e9ebf1] bg-white px-3.5 py-2 text-[12.5px] font-medium text-[#161822] hover:bg-[#f8f9fc]">
            <Download size={14} /> Export CSV
          </button>
          <button onClick={() => setNotice("Credit purchase is a visual preview in this design.")} className="rounded-lg bg-[#645cff] px-3.5 py-2 text-[12.5px] font-medium text-white hover:bg-[#534be6]">
            Buy credits
          </button>
        </div>
      </div>

      {notice && (
        <div className="flex items-center justify-between rounded-lg border border-[#e4e1ff] bg-[#f7f6ff] px-4 py-2.5 text-[12px] text-[#5149d8]">
          {notice}
          <button onClick={() => setNotice("")} className="font-semibold">Dismiss</button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="TOTAL SPEND" value={money(totalSpend)} sub="lifetime, all products" icon={Wallet} color="text-violet-600" bg="bg-[#f1f0ff]" pct={45} />
        <Kpi label="INVOICES COUNT" value={String(invoices.length)} sub="recorded statements" icon={CreditCard} color="text-green-600" bg="bg-[#ecfdf5]" pct={36} />
        <Kpi label="OUTSTANDING" value={money(outstanding)} sub="awaiting settlement" icon={outstanding > 0 ? AlertCircle : CheckCircle2} color="text-amber-600" bg="bg-[#fffbeb]" pct={outstanding > 0 ? 45 : 100} />
        <Kpi label="SUBSCRIPTION" value="$249" sub="Private server · monthly" icon={Sparkles} color="text-violet-600" bg="bg-[#f1f0ff]" pct={38} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="overflow-hidden rounded-xl border border-[#e9ebf1] bg-white">
          <div className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-[14.5px] font-semibold text-[#161822]">Invoice history</h2>
              <p className="mt-0.5 text-[12px] text-[#717a8e]">Every charge, with its settlement status</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter invoices by status" className="h-9 rounded-lg border border-[#e9ebf1] bg-white px-2.5 text-[12px] text-[#161822]">
                <option value="All">All statuses</option>
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
              </select>
              <div className="relative w-full sm:w-44">
                <Search size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#717a8e]" />
                <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search invoices..." aria-label="Search invoices" className="h-9 w-full rounded-lg border border-[#e9ebf1] bg-white pl-8 pr-2.5 text-[12px] focus:border-[#645cff] focus:outline-none" />
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[580px] border-collapse text-left">
              <thead>
                <tr className="border-y border-[#e9ebf1] bg-[#f8f9fc] text-[11px] font-semibold uppercase tracking-[.05em] text-[#717a8e]">
                  <th className="px-5 py-3">Invoice</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right"> </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0f2f7]">
                {filtered.length === 0 ? (
                  <tr><td colSpan={6} className="px-5 py-10 text-center text-[13px] text-[#717a8e]">No invoices match your filters.</td></tr>
                ) : filtered.map((invoice) => (
                  <tr key={invoice.id} className="hover:bg-[#fafbfe]">
                    <td className="px-5 py-3.5 font-mono text-[12px] text-[#161822]">{invoice.id}</td>
                    <td className="px-4 py-3.5 text-[12.5px] font-medium text-[#161822]">{invoice.description}</td>
                    <td className="px-4 py-3.5 text-[12.5px] text-[#717a8e]">{invoice.date}</td>
                    <td className="px-4 py-3.5 text-[12.5px] font-semibold tabular-nums text-[#161822]">{money(invoice.amount)}</td>
                    <td className="px-4 py-3.5">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-semibold ${invoice.status === "Paid" ? "bg-[#ecfdf5] text-[#168653]" : "bg-[#fffbeb] text-[#b7791f]"}`}>
                        {invoice.status === "Paid" ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                        {invoice.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button onClick={() => downloadReceipt(invoice)} className="inline-flex items-center gap-1 text-[12px] font-medium text-[#645cff] hover:text-[#534be6]">
                        <Download size={13} /> Receipt
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-[#e9ebf1] px-5 py-3 text-[11px] text-[#9299a9]">
            Showing {filtered.length} of {invoices.length} invoices
          </div>
        </section>

        <div className="space-y-4">
          <section className="rounded-xl border border-[#e9ebf1] bg-white p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-[14.5px] font-semibold text-[#161822]">Payment methods</h2>
                <p className="mt-0.5 text-[12px] text-[#717a8e]">Cards used for tasks and credits</p>
              </div>
              <button onClick={() => setNotice("Payment methods management is available in the Payment Methods page preview.")} className="rounded-lg border border-[#e9ebf1] px-2.5 py-1 text-[11.5px] font-medium text-[#161822] hover:bg-[#f8f9fc]">Manage</button>
            </div>
            <div className="mt-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2 rounded-[10px] border border-[#e9ebf1] px-3 py-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-10 items-center justify-center rounded bg-[#f1f2f9] text-[10px] font-bold text-[#4e5668]">VISA</span>
                  <div><p className="text-[12.5px] font-semibold text-[#161822]">•••• 4242</p><p className="text-[11px] text-[#717a8e]">Expires 08/2028</p></div>
                </div>
                <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#16a26a]"><CheckCircle2 size={13} /> Default</span>
              </div>
              <div className="flex items-center justify-between gap-2 rounded-[10px] border border-[#e9ebf1] px-3 py-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-10 items-center justify-center rounded bg-[#f1f2f9] text-[10px] font-bold text-[#4e5668]">MC</span>
                  <div><p className="text-[12.5px] font-semibold text-[#161822]">•••• 8819</p><p className="text-[11px] text-[#717a8e]">Expires 02/2029</p></div>
                </div>
                <button onClick={() => setNotice("Default payment method updated in this preview only.")} className="text-[11.5px] font-medium text-[#645cff]">Make default</button>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-[#e9ebf1] bg-white p-5">
            <h2 className="text-[14.5px] font-semibold text-[#161822]">Current plan</h2>
            <p className="mt-0.5 text-[12px] text-[#717a8e]">Professional</p>
            <div className="mt-4 flex items-center justify-between">
              <p className="text-[22px] font-semibold text-[#161822]">$249 <span className="text-[12.5px] font-normal text-[#717a8e]">/month</span></p>
              <span className="rounded-full bg-[#ecfdf5] px-2.5 py-1 text-[10.5px] font-semibold text-[#168653]">Active</span>
            </div>
            <p className="mt-3 text-[12px] text-[#717a8e]">• Dedicated environment in us-east-1</p>
            <button onClick={() => setNotice("Plan management is available in Billing & Subscription.")} className="mt-4 w-full rounded-lg border border-[#e9ebf1] bg-white py-2 text-[12.5px] font-medium text-[#161822] hover:bg-[#f8f9fc]">Manage plan</button>
          </section>
        </div>
      </div>
    </div>
  );
}
