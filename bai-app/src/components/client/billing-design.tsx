"use client";

import type { LucideIcon } from "lucide-react";

import { useState } from "react";
import {
  ArrowUpRight, CheckCircle2, Coins, CreditCard, Download,
  Gauge, Plus, Search, Trash2, TrendingDown,
  Wallet, X, FileText
} from "lucide-react";

const invoices = [
  { id: "INV-2026-12", date: "Dec 1, 2026", description: "Private Server — Professional (Dec)", amount: 249, status: "Paid", method: "Visa •••• 4242" },
  { id: "INV-2026-11C", date: "Nov 18, 2026", description: "BAI Credit Pack — 250,000 credits", amount: 215, status: "Paid", method: "Visa •••• 4242" },
  { id: "INV-2026-11", date: "Nov 1, 2026", description: "Private Server — Professional (Nov)", amount: 249, status: "Paid", method: "Visa •••• 4242" },
  { id: "INV-2026-10", date: "Oct 1, 2026", description: "Private Server — Professional (Oct)", amount: 249, status: "Paid", method: "Visa •••• 4242" },
];

const initialMethods = [
  { id: "pm-1", brand: "Visa", last4: "4242", exp: "08/2028", holder: "Morgan Technologies Inc.", isDefault: true },
  { id: "pm-2", brand: "Mastercard", last4: "8819", exp: "02/2029", holder: "Morgan Technologies AP", isDefault: false },
];

const money = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);

function KpiCard({ label, value, detail, icon: Icon, color, trend }: {
  label: string; value: string; detail: string; icon: LucideIcon; color: string; trend?: string;
}) {
  return (
    <div className="rounded-xl border border-[#e9ebf1] bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-semibold tracking-[.08em] text-[#8991a2]">{label}</p>
        <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${color}`}><Icon size={17}/></div>
      </div>
      <p className="mt-3 text-[25px] font-bold tracking-tight text-[#202333]">{value}</p>
      <div className="mt-2 flex items-center gap-1.5 text-[11px] text-[#7d8596]">
        {trend && <span className="font-semibold text-[#16a36a]">{trend}</span>}{detail}
      </div>
    </div>
  );
}

export default function BillingDesign() {
  const [methods, setMethods] = useState(initialMethods);
  const [selectedInvoice, setSelectedInvoice] = useState<(typeof invoices)[number] | null>(null);
  const [query, setQuery] = useState("");
  const [showAllMethods, setShowAllMethods] = useState(false);

  const filteredInvoices = invoices.filter((invoice) =>
    `${invoice.id} ${invoice.description} ${invoice.date}`.toLowerCase().includes(query.toLowerCase())
  );

  const setDefault = (id: string) => {
    setMethods((current) => current.map((method) => ({ ...method, isDefault: method.id === id })));
  };

  const removeMethod = (id: string) => {
    setMethods((current) => current.filter((method) => method.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-[.13em] text-[#655df5]">BILLING</p>
          <h1 className="mt-2 text-[27px] font-bold tracking-tight text-[#202333]">Billing &amp; Subscription</h1>
          <p className="mt-1.5 text-[13px] text-[#7b8495]">Your plan, payment methods, invoices and total platform spend — updated as tasks settle.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => document.getElementById("payment-methods")?.scrollIntoView({ behavior: "smooth" })} className="flex h-9 items-center gap-2 rounded-lg border border-[#e3e6ed] bg-white px-3.5 text-[12px] font-semibold text-[#454c5d] hover:bg-slate-50">
            <CreditCard size={14}/> Payment methods
          </button>
          <button onClick={() => window.print()} className="flex h-9 items-center gap-2 rounded-lg bg-[#625cf5] px-3.5 text-[12px] font-semibold text-white hover:bg-[#514be5]">
            <Download size={14}/> Export statement
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="TOTAL PLATFORM SPEND" value="$1,426" detail="Across the last 3 months" icon={Wallet} color="bg-[#eeedff] text-[#625cf5]" trend="+12.8%" />
        <KpiCard label="MONTHLY PLAN" value="$249" detail="Professional · Monthly" icon={CreditCard} color="bg-[#eaf7f0] text-[#179b69]" />
        <KpiCard label="TOKEN BALANCE" value="425,000" detail="Available credits" icon={Coins} color="bg-[#fff5e7] text-[#d99126]" />
        <KpiCard label="OUTSTANDING" value="$0" detail="No pending payments" icon={CheckCircle2} color="bg-[#eaf7f0] text-[#179b69]" />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.55fr_1fr]">
        <section className="rounded-xl border border-[#e9ebf1] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-bold text-[#252a3a]">Subscription</h2>
              <p className="mt-1 text-[11px] text-[#9299a8]">Your active plan and billing cycle</p>
            </div>
            <span className="flex items-center gap-1.5 rounded-full bg-[#eaf7f0] px-2.5 py-1 text-[10px] font-semibold text-[#15945f]"><span className="h-1.5 w-1.5 rounded-full bg-[#20ad72]"/> Active</span>
          </div>

          <div className="mt-5 rounded-xl border border-[#e9e8ff] bg-gradient-to-br from-[#f8f7ff] to-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-medium text-[#777f91]">CURRENT PLAN</p>
                <h3 className="mt-1 text-[21px] font-bold text-[#27263d]">Private Server — Professional</h3>
                <p className="mt-1 text-[11px] text-[#858da0]">Dedicated infrastructure · United States</p>
              </div>
              <div className="text-right">
                <p className="text-[25px] font-bold text-[#625cf5]">$249<span className="text-[11px] font-medium text-[#858da0]"> / month</span></p>
                <p className="text-[10px] text-[#858da0]">Billed monthly</p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button className="flex h-8 items-center gap-1.5 rounded-lg bg-[#625cf5] px-3 text-[11px] font-semibold text-white"><Plus size={13}/> Buy credits</button>
              <button className="flex h-8 items-center gap-1.5 rounded-lg border border-[#e2e3ed] bg-white px-3 text-[11px] font-semibold text-[#555d70]">Billing support <ArrowUpRight size={12}/></button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-x-5 gap-y-4 sm:grid-cols-3">
            {[
              ["Started", "Jan 14, 2026"],
              ["Overage rate", "$0.004 / credit"],
              ["Renews", "Jan 1, 2027"],
              ["Billing cycle", "Monthly"],
              ["Included tokens", "75,000 / month"],
              ["Next charge", "$249 · Jan 1"],
            ].map(([label, value]) => (
              <div key={label}>
                <p className="text-[10px] font-medium text-[#9299a8]">{label}</p>
                <p className="mt-1 text-[12px] font-semibold text-[#34394a]">{value}</p>
              </div>
            ))}
          </div>

          <div className="mt-5 border-t border-[#edf0f4] pt-4">
            <p className="mb-3 text-[11px] font-semibold text-[#51586a]">Plan benefits</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {["Dedicated private server", "Priority task processing", "Advanced integrations", "24/7 priority support"].map((item) => (
                <div key={item} className="flex items-center gap-2 text-[11px] text-[#697284]"><CheckCircle2 size={13} className="text-[#20a66e]"/>{item}</div>
              ))}
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-[#e9ebf1] bg-white p-5">
          <div>
            <h2 className="text-[15px] font-bold text-[#252a3a]">Spend breakdown</h2>
            <p className="mt-1 text-[11px] text-[#9299a8]">Platform spend overview</p>
          </div>
          <div className="mt-6 rounded-xl bg-[#f8f8fc] p-4">
            <p className="text-[10px] font-semibold tracking-wide text-[#8b93a4]">TOTAL SPEND THIS PERIOD</p>
            <p className="mt-2 text-[28px] font-bold text-[#252a3a]">$249.00</p>
            <div className="mt-3 flex items-center gap-1.5 text-[10px] text-[#159b67]"><TrendingDown size={13}/> Within your monthly plan</div>
          </div>
          <div className="mt-5 space-y-4">
            {[
              { label: "Monthly subscription", amount: "$249.00", pct: 100, color: "bg-[#625cf5]" },
              { label: "Credit purchases", amount: "$0.00", pct: 0, color: "bg-[#e5a43b]" },
              { label: "Usage overages", amount: "$0.00", pct: 0, color: "bg-[#e36b70]" },
            ].map((item) => (
              <div key={item.label}>
                <div className="mb-2 flex justify-between text-[11px]"><span className="text-[#687184]">{item.label}</span><span className="font-semibold text-[#34394a]">{item.amount}</span></div>
                <div className="h-1.5 overflow-hidden rounded-full bg-[#eff0f5]"><div className={`h-full rounded-full ${item.color}`} style={{ width: `${item.pct}%` }}/></div>
              </div>
            ))}
          </div>
          <div className="mt-6 rounded-lg border border-[#e9ebf1] p-3">
            <div className="flex items-center gap-2"><Gauge size={15} className="text-[#625cf5]"/><p className="text-[11px] font-semibold text-[#4b5264]">Spend insights</p></div>
            <p className="mt-2 text-[11px] leading-5 text-[#858da0]">Your current spend is covered by your Professional monthly subscription. No additional usage charges are due.</p>
          </div>
        </section>
      </div>

      <section className="overflow-hidden rounded-xl border border-[#e9ebf1] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#edf0f4] px-5 py-4">
          <div>
            <h2 className="text-[15px] font-bold text-[#252a3a]">Invoices</h2>
            <p className="mt-1 text-[11px] text-[#9299a8]">View and download your billing history</p>
          </div>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9aa1af]"/>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search invoices..." className="h-9 w-[190px] rounded-lg border border-[#e5e8ef] bg-white pl-9 pr-3 text-[11px] outline-none focus:border-[#8a84ff]"/>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left">
            <thead className="bg-[#fafbfc] text-[10px] font-semibold uppercase tracking-wide text-[#9299a8]">
              <tr>{["Invoice", "Description", "Issued", "Amount", "Status", "Receipt"].map((heading) => <th key={heading} className="px-5 py-3">{heading}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-[#f0f1f5]">
              {filteredInvoices.map((invoice) => (
                <tr key={invoice.id} className="text-[11px] hover:bg-[#fafbff]">
                  <td className="px-5 py-4 font-semibold text-[#514bea]">{invoice.id}</td>
                  <td className="px-5 py-4 text-[#51596b]">{invoice.description}</td>
                  <td className="px-5 py-4 text-[#778092]">{invoice.date}</td>
                  <td className="px-5 py-4 font-semibold text-[#34394a]">{money(invoice.amount)}</td>
                  <td className="px-5 py-4"><span className="rounded-full bg-[#eaf7f0] px-2.5 py-1 text-[10px] font-semibold text-[#15945f]">{invoice.status}</span></td>
                  <td className="px-5 py-4"><button onClick={() => setSelectedInvoice(invoice)} className="flex items-center gap-1.5 font-semibold text-[#625cf5] hover:underline"><FileText size={13}/> View receipt</button></td>
                </tr>
              ))}
              {filteredInvoices.length === 0 && <tr><td colSpan={6} className="px-5 py-8 text-center text-[12px] text-[#9299a8]">No invoices found.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section id="payment-methods" className="rounded-xl border border-[#e9ebf1] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[15px] font-bold text-[#252a3a]">Payment methods</h2>
            <p className="mt-1 text-[11px] text-[#9299a8]">Manage the cards used for your subscription and purchases</p>
          </div>
          <button onClick={() => setShowAllMethods(!showAllMethods)} className="flex h-8 items-center gap-1.5 rounded-lg border border-[#e3e6ed] px-3 text-[11px] font-semibold text-[#535b6d]"><Plus size={13}/> Add payment method</button>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {methods.map((method) => (
            <div key={method.id} className="rounded-xl border border-[#e8eaf0] p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-12 items-center justify-center rounded-md bg-[#f1f2f7] text-[11px] font-bold text-[#485064]">{method.brand === "Visa" ? "VISA" : "MC"}</div>
                  <div><p className="text-[12px] font-semibold text-[#34394a]">{method.brand} ending in {method.last4}</p><p className="mt-1 text-[10px] text-[#9299a8]">Expires {method.exp}</p></div>
                </div>
                {method.isDefault && <span className="rounded-full bg-[#efeeff] px-2.5 py-1 text-[9px] font-semibold text-[#625cf5]">Default</span>}
              </div>
              <p className="mt-4 text-[10px] text-[#858da0]">{method.holder}</p>
              <div className="mt-3 flex items-center justify-between border-t border-[#f0f1f5] pt-3">
                {!method.isDefault ? <button onClick={() => setDefault(method.id)} className="text-[10px] font-semibold text-[#625cf5] hover:underline">Make default</button> : <span className="text-[10px] text-[#15945f]">Primary payment method</span>}
                <button onClick={() => removeMethod(method.id)} className="flex items-center gap-1 text-[10px] text-[#9a6570] hover:text-red-600"><Trash2 size={12}/> Remove</button>
              </div>
            </div>
          ))}
          {methods.length === 0 && <p className="text-[12px] text-[#9299a8]">No payment methods saved.</p>}
        </div>
        {showAllMethods && <p className="mt-3 rounded-lg bg-[#f8f8fc] p-3 text-[11px] text-[#7b8495]">Adding a payment method is not available in this design preview.</p>}
      </section>

      {selectedInvoice && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#171827]/40 p-4" onClick={() => setSelectedInvoice(null)}>
          <div role="dialog" aria-modal="true" className="w-full max-w-[460px] rounded-2xl bg-white p-6 shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-center justify-between">
              <div><p className="text-[10px] font-bold tracking-widest text-[#625cf5]">INVOICE DETAILS</p><h3 className="mt-1 text-[18px] font-bold text-[#252a3a]">{selectedInvoice.id}</h3></div>
              <button onClick={() => setSelectedInvoice(null)} className="rounded-lg p-2 text-[#81899a] hover:bg-slate-100"><X size={17}/></button>
            </div>
            <div className="mt-5 space-y-3 rounded-xl bg-[#f8f8fc] p-4 text-[12px]">
              <div className="flex justify-between gap-3"><span className="text-[#858da0]">Description</span><span className="text-right font-medium text-[#34394a]">{selectedInvoice.description}</span></div>
              <div className="flex justify-between"><span className="text-[#858da0]">Issued</span><span className="font-medium text-[#34394a]">{selectedInvoice.date}</span></div>
              <div className="flex justify-between"><span className="text-[#858da0]">Payment method</span><span className="font-medium text-[#34394a]">{selectedInvoice.method}</span></div>
              <div className="flex justify-between"><span className="text-[#858da0]">Status</span><span className="font-semibold text-[#15945f]">{selectedInvoice.status}</span></div>
              <div className="flex justify-between border-t border-[#e7e8ef] pt-3"><span className="font-semibold text-[#34394a]">Total paid</span><span className="text-[17px] font-bold text-[#252a3a]">{money(selectedInvoice.amount)}</span></div>
            </div>
            <button onClick={() => setSelectedInvoice(null)} className="mt-5 h-9 w-full rounded-lg bg-[#625cf5] text-[12px] font-semibold text-white">Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
