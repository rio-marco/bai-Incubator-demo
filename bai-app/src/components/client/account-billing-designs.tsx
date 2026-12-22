"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { LucideIcon } from "lucide-react";
import { notifySuccess, notifyError, notifyLoading, dismissToast } from "@/lib/toast";
import { getCountryOptions } from "@/lib/countries";
import { getMaxNationalNumberLength, sanitizeNationalNumberInput, validateNationalPhoneForCountry } from "@/lib/phone";

const COMPANY_NAME_RE = new RegExp("^[\\p{L}][\\p{L}\\s&.,'()\\-/’]*$", "u");
function isValidCompanyName(value: string) {
  const v = value.trim();
  if (!v) return false;
  // Must start with a letter and contain only letters/spaces/approved punctuation; no digits.
  return COMPANY_NAME_RE.test(v);
}
const CONTACT_NAME_RE = new RegExp("^[\\p{L}\\p{M}]+(?:[\\p{L}\\p{M}\\s'\\-’]*[\\p{L}\\p{M}])?$", "u");
function isValidContactName(value: string) {
  return CONTACT_NAME_RE.test(value.trim());
}

function flagEmoji(code: string) {
  if (!/^[A-Z]{2}$/.test(code)) return "";
  const chars = Array.from(code);
  return String.fromCodePoint(...chars.map((c) => 127397 + c.charCodeAt(0)));
}

type Option = { value: string; label: string; keywords?: string };

function SearchSelect({
  value,
  options,
  placeholder,
  onChange,
  hasError,
  ariaLabel,
  className,
}: {
  value: string;
  options: Option[];
  placeholder: string;
  onChange: (value: string) => void;
  hasError?: boolean;
  ariaLabel?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement | null>(null);
  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => {
      const hay = `${o.label} ${o.keywords ?? ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [options, query]);

  return (
    <div ref={rootRef} className={`relative ${className ?? ""}`}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`flex w-full items-center justify-between gap-2 rounded-[8px] border px-3 py-2 text-left text-[13px] outline-none focus:border-[#645cff] ${hasError ? "border-[#f1b5b5] bg-[#fffafa]" : "border-[#e9ebf1] bg-white"}`}
      >
        <span className={selected ? "truncate text-[#161822]" : "truncate text-[#8a91a1]"}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown size={14} className="shrink-0 text-[#9299a9]" />
      </button>

      {open && (
        <div className="absolute z-20 mt-1 w-full rounded-[10px] border border-[#e9ebf1] bg-white shadow-[0_10px_24px_rgba(15,23,42,0.08)]">
          <div className="border-b border-[#f0f2f7] p-2">
            <input
              autoFocus
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search..."
              className="w-full rounded-[7px] border border-[#e9ebf1] px-2.5 py-1.5 text-[12px] text-[#161822] outline-none focus:border-[#645cff]"
            />
          </div>
          <div role="listbox" className="max-h-56 overflow-y-auto py-1">
            <button
              type="button"
              onClick={() => { onChange(""); setOpen(false); }}
              className={`block w-full px-3 py-2 text-left text-[12px] hover:bg-[#f8f9fc] ${value === "" ? "text-[#645cff]" : "text-[#717a8e]"}`}
            >
              {placeholder}
            </button>
            {filtered.length === 0 ? (
              <p className="px-3 py-2 text-[12px] text-[#717a8e]">No matches</p>
            ) : filtered.map((option) => (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={value === option.value}
                onClick={() => { onChange(option.value); setOpen(false); }}
                className={`block w-full px-3 py-2 text-left text-[12px] hover:bg-[#f8f9fc] ${value === option.value ? "bg-[#f6f5ff] text-[#4f46d8]" : "text-[#161822]"}`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
import {
  Coins, TrendingDown, Gauge, Zap, Plus, Download,
  ShieldCheck, FileText, Monitor, Trash2,
 Wallet, Activity,
  CalendarDays, KeyRound, ChevronDown
} from "lucide-react";

const panel = "rounded-xl border border-[#e9ebf1] bg-white p-5";
const input = "w-full rounded-lg border border-[#e9ebf1] bg-white px-3 py-2 text-[13px] text-[#161822] outline-none focus:border-[#645cff]";
const primary = "rounded-lg bg-[#645cff] px-4 py-2 text-[12.5px] font-medium text-white hover:bg-[#534be6]";
const secondary = "rounded-lg border border-[#e9ebf1] bg-white px-3.5 py-2 text-[12px] font-medium text-[#161822] hover:bg-[#f8f9fc]";
const muted = "text-[#717a8e]";

function Header({ eyebrow, title, desc, action }: { eyebrow: string; title: string; desc: string; action?: ReactNode }) {
  return <div className="flex flex-wrap items-start justify-between gap-3"><div><p className={`text-[11px] font-semibold tracking-wider ${muted}`}>{eyebrow}</p><h1 className="mt-1 text-[27px] font-semibold tracking-tight text-[#161822]">{title}</h1><p className={`mt-1 text-[13.5px] ${muted}`}>{desc}</p></div>{action}</div>;
}
function Panel({ title, desc, children }: { title: string; desc?: string; children: ReactNode }) {
  return <section className={panel}><h2 className="text-[14.5px] font-semibold text-[#161822]">{title}</h2>{desc && <p className={`mt-0.5 text-[12px] ${muted}`}>{desc}</p>}<div className="mt-4">{children}</div></section>;
}
function Metric({ label, value, sub, icon: Icon, color = "#645cff" }: { label: string; value: string; sub: string; icon: LucideIcon; color?: string }) {
  return <div className={panel}><div className="flex items-center justify-between"><span className={`text-[10px] font-semibold tracking-wider ${muted}`}>{label}</span><span className="rounded-lg bg-[#f3f2ff] p-2" style={{ color }}><Icon size={17}/></span></div><p className="mt-3 text-[25px] font-semibold text-[#161822]">{value}</p><p className={`mt-1 text-[11px] ${muted}`}>{sub}</p><div className="mt-3 h-1.5 rounded-full bg-[#f0f1f6]"><div className="h-1.5 w-2/3 rounded-full" style={{ background: color }}/></div></div>;
}
function Table({ headers, rows }: { headers: string[]; rows: ReactNode[][] }) {
  return <div className="overflow-x-auto"><table className="w-full text-left text-[12px]"><thead><tr className="border-y border-[#e9ebf1] bg-[#f8f9fc] text-[10px] font-semibold uppercase tracking-wide text-[#717a8e]">{headers.map(h=><th key={h} className="whitespace-nowrap px-4 py-3">{h}</th>)}</tr></thead><tbody className="divide-y divide-[#f0f2f7]">{rows.map((row,i)=><tr key={i} className="hover:bg-[#fafbfe]">{row.map((cell,j)=><td key={j} className="whitespace-nowrap px-4 py-3 text-[#4e5668]">{cell}</td>)}</tr>)}</tbody></table></div>;
}
const Badge = ({ children, green=false }: { children: ReactNode; green?: boolean }) => <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${green ? "bg-[#ecfdf5] text-[#16865b]" : "bg-[#f1f0ff] text-[#645cff]"}`}>{children}</span>;

export function TokenManagementDesign() {
  const [range, setRange] = useState("6M");

  const usageHistory = [
    { month: "Jan", tokens: 24800 }, { month: "Feb", tokens: 29200 },
    { month: "Mar", tokens: 33600 }, { month: "Apr", tokens: 31400 },
    { month: "May", tokens: 38900 }, { month: "Jun", tokens: 45200 },
    { month: "Jul", tokens: 42000 }, { month: "Aug", tokens: 58500 },
    { month: "Sep", tokens: 52000 }, { month: "Oct", tokens: 78200 },
    { month: "Nov", tokens: 86400 }, { month: "Dec", tokens: 66400 }
  ];

  const agents = [
    { id: "agent-claude", initials: "AN", avatarBg: "#d97745", name: "Claude Business Assistant", tasks: 2, tokens: 19800 },
    { id: "agent-gpt", initials: "OP", avatarBg: "#0ea371", name: "GPT Operations Agent", tasks: 2, tokens: 24500 },
    { id: "agent-gemini", initials: "GO", avatarBg: "#4285f4", name: "Gemini Document Analyst", tasks: 1, tokens: 2700 },
    { id: "agent-neuralworks", initials: "NE", avatarBg: "#0f9b8e", name: "NeuralWorks Forecast Agent", tasks: 1, tokens: 7000 },
    { id: "agent-qwen", initials: "AL", avatarBg: "#6c5ce7", name: "Qwen Business Agent", tasks: 1, tokens: 12400 },
    { id: "agent-deepseek", initials: "DE", avatarBg: "#4c6ef5", name: "DeepSeek Data Processor", tasks: 1, tokens: 0 }
  ];

  const ledger = [
    { id: "1", date: "Dec 10, 2026", type: "Usage", description: "TSK-4821 · Claude Business Assistant", credits: -12500 },
    { id: "2", date: "Dec 10, 2026", type: "Usage", description: "TSK-4819 · Claude Business Assistant", credits: -7300 },
    { id: "3", date: "Dec 8, 2026", type: "Usage", description: "TSK-4820 · GPT Operations Agent", credits: -15000 },
    { id: "4", date: "Nov 18, 2026", type: "Purchase", description: "Growth Pack top-up (INV-2026-11C)", credits: 250000 },
    { id: "5", date: "Nov 1, 2026", type: "Adjustment", description: "Monthly plan credit grant", credits: 75000 }
  ];

  const tasks = [12500, 15000, 7300, 2700, 7000, 9500, 12400, 6800, 4100, 8200, 4300, 5900, 3900, 6100, 5200, 4800, 2100, 3400];
  const avgPerTask = Math.round(tasks.reduce((sum, value) => sum + value, 0) / tasks.length);
  const deployedCount = 6;
  const availableCredits = 425000;
  const monthlyTokensUsed = 66400;
  const monthlyAllowance = 75000;
  const chartData = range === "3M" ? usageHistory.slice(-3) : range === "6M" ? usageHistory.slice(-6) : usageHistory;
  const formatNumber = (value: number) => value.toLocaleString("en-US");

  const packs = [
    { id: "pack-100k", title: "100,000 credits", sub: "Starter Pack · ≈ 8 average tasks", price: "$95", popular: false },
    { id: "pack-250k", title: "250,000 credits", sub: "Growth Pack · ≈ 20 average tasks", price: "$215", popular: true },
    { id: "pack-1m", title: "1,000,000 credits", sub: "Enterprise Pack · ≈ 80 average tasks", price: "$720", popular: false }
  ];

  const kpis = [
    { label: "AVAILABLE CREDITS", value: formatNumber(availableCredits), sub: `≈ ${Math.floor(availableCredits / 12500)} more executions`, icon: Coins, color: "#645cff", pct: Math.min(100, Math.round(availableCredits / 10000)) },
    { label: "CONSUMED (PERIOD)", value: `${Math.round(monthlyTokensUsed / 1000)}K`, sub: "across all agents", icon: TrendingDown, color: "#da9620", pct: Math.min(100, Math.round(monthlyTokensUsed / monthlyAllowance * 100)) },
    { label: "AVERAGE PER TASK", value: formatNumber(avgPerTask), sub: "tokens in + out", icon: Gauge, color: "#645cff", pct: 42 },
    { label: "ACTIVE AGENTS", value: String(deployedCount), sub: "consuming credits", icon: Zap, color: "#16a26a", pct: Math.min(100, deployedCount * 16) }
  ];

  return <div className="space-y-5">
    <Header eyebrow="TOKEN MANAGEMENT" title="AI Token Credits" desc="Monitor consumption across your agents, review the usage ledger and top up when the balance runs low." action={<button type="button" className={secondary}><Download size={14} className="mr-1.5 inline"/> Invoices</button>}/>

    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {kpis.map((item) => {
        const Icon = item.icon;
        return <div key={item.label} className={panel}>
          <div className="flex items-center justify-between">
            <span className={`text-[10px] font-semibold tracking-wider ${muted}`}>{item.label}</span>
            <span className="rounded-lg bg-[#f3f2ff] p-2" style={{ color: item.color }}><Icon size={17}/></span>
          </div>
          <p className="mt-3 text-[25px] font-semibold text-[#161822] tabular-nums">{item.value}</p>
          <p className={`mt-1 text-[11px] ${muted}`}>{item.sub}</p>
          <div className="mt-3 h-1.5 rounded-full bg-[#f0f1f6]">
            <div className="h-1.5 rounded-full" style={{ width: `${item.pct}%`, background: item.color }}/>
          </div>
        </div>;
      })}
    </div>

    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
      <section className={panel}>
        <h2 className="text-[14.5px] font-semibold text-[#161822]">Consumption trend</h2>
        <p className={`mt-0.5 text-[12px] ${muted}`}>{range === "All" ? "Last 12 months" : `Last ${range === "3M" ? "3" : "6"} months`}</p>
        <div className="mb-3 mt-3 flex justify-end gap-1">
          {["3M", "6M", "All"].map((item) => <button key={item} type="button" onClick={() => setRange(item)} className={`rounded-md px-3 py-1 text-[11px] font-medium ${range === item ? "bg-[#645cff] text-white" : "bg-[#f5f5f8] text-[#717a8e] hover:bg-[#eeedf5]"}`}>{item}</button>)}
        </div>
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="tokenMgmtGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#645cff" stopOpacity={0.22}/>
                  <stop offset="95%" stopColor="#645cff" stopOpacity={0.01}/>
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#edf0f5" strokeDasharray="3 3" vertical={false}/>
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#717a8e" }} axisLine={{ stroke: "#e9ebf1" }} tickLine={false}/>
              <YAxis tickFormatter={(value) => value === 0 ? "0" : `${Math.round(value / 1000)}k`} tick={{ fontSize: 10, fill: "#717a8e" }} axisLine={false} tickLine={false} width={38}/>
              <Tooltip formatter={(value) => [formatNumber(Number(value)), "Credits"]} contentStyle={{ border: "1px solid #e9ebf1", borderRadius: 8, fontSize: 12 }}/>
              <Area type="monotone" dataKey="tokens" stroke="#645cff" strokeWidth={2} fill="url(#tokenMgmtGrad)" activeDot={{ r: 4 }}/>
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      <Panel title="Buy credits" desc="Choose a credit pack for your workspace">
        <div className="space-y-3">
          {packs.map((pack) => <div key={pack.id} className={`rounded-lg border p-3 ${pack.popular ? "border-[#cfcaff] bg-[#f8f7ff]" : "border-[#e9ebf1] bg-white"}`}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[13px] font-semibold text-[#161822]">{pack.title}</p>
                <p className={`mt-1 text-[11px] ${muted}`}>{pack.sub}</p>
                {pack.popular && <span className="mt-2 inline-block rounded-full bg-[#eeecff] px-2 py-0.5 text-[9px] font-semibold text-[#645cff]">POPULAR</span>}
              </div>
              <p className="text-[13px] font-semibold text-[#161822]">{pack.price}</p>
            </div>
            <button type="button" onClick={() => window.alert("Demo only — purchases are not processed.")} className={`mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-[7px] py-1.5 text-[12px] font-medium ${pack.popular ? "bg-[#645cff] text-white hover:bg-[#534be6]" : "border border-[#e9ebf1] bg-white text-[#161822] hover:bg-[#f8f9fc]"}`}>
              <Plus className="h-3.5 w-3.5"/> Purchase
            </button>
          </div>)}
        </div>
        <p className={`mt-3 text-[10px] ${muted}`}>Applied to your balance immediately</p>
      </Panel>
    </div>

    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <div className="overflow-hidden rounded-[12px] border border-[#e9ebf1] bg-white">
        <div className="px-5 py-4">
          <h2 className="text-[14.5px] font-semibold text-[#161822]">Consumption by agent</h2>
          <p className={`mt-0.5 text-[12px] ${muted}`}>Tokens and spend per agent</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead><tr className="border-y border-[#e9ebf1] bg-[#f8f9fc] text-[10.5px] font-semibold uppercase tracking-[0.05em] text-[#717a8e]">
              <th className="px-5 py-2.5">Agent</th><th className="px-4 py-2.5">Tasks</th><th className="px-5 py-2.5 text-right">Tokens</th>
            </tr></thead>
            <tbody className="divide-y divide-[#f0f2f7]">
              {agents.map((agent) => <tr key={agent.id} className="hover:bg-[#fafbfe]">
                <td className="px-5 py-2.5"><div className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px] text-[9.5px] font-bold text-white" style={{ backgroundColor: agent.avatarBg }}>{agent.initials}</span>
                  <span className="text-[12.5px] font-medium text-[#161822]">{agent.name}</span>
                </div></td>
                <td className="px-4 py-2.5 text-[12.5px] text-[#4e5668] tabular-nums">{agent.tasks}</td>
                <td className="px-5 py-2.5 text-right text-[12.5px] text-[#161822] tabular-nums">{formatNumber(agent.tokens)}</td>
              </tr>)}
            </tbody>
          </table>
        </div>
      </div>

      <div className="overflow-hidden rounded-[12px] border border-[#e9ebf1] bg-white">
        <div className="px-5 py-4">
          <h2 className="text-[14.5px] font-semibold text-[#161822]">Usage history</h2>
          <p className={`mt-0.5 text-[12px] ${muted}`}>Credit movements on your account</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead><tr className="border-y border-[#e9ebf1] bg-[#f8f9fc] text-[10.5px] font-semibold uppercase tracking-[0.05em] text-[#717a8e]">
              <th className="px-5 py-2.5">Date</th><th className="px-4 py-2.5">Type</th><th className="px-4 py-2.5">Reference</th><th className="px-5 py-2.5 text-right">Credits</th>
            </tr></thead>
            <tbody className="divide-y divide-[#f0f2f7]">
              {ledger.map((row) => <tr key={row.id} className="hover:bg-[#fafbfe]">
                <td className="whitespace-nowrap px-5 py-3 text-[12px] text-[#717a8e]">{row.date}</td>
                <td className="px-4 py-3 text-[12.5px] font-medium text-[#161822]">{row.type}</td>
                <td className="px-4 py-3 text-[12px] text-[#717a8e]">{row.description}</td>
                <td className={`whitespace-nowrap px-5 py-3 text-right text-[12.5px] font-semibold tabular-nums ${row.credits >= 0 ? "text-[#16a26a]" : "text-[#dc4c4c]"}`}>{row.credits >= 0 ? "+" : ""}{formatNumber(row.credits)}</td>
              </tr>)}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>;
}

export function CreditsBalanceDesign() {
  const [auto,setAuto] = useState(true);
  return <div className="space-y-5">
    <Header eyebrow="BILLING" title="Credits & Balance" desc="BAI credits are separate from cash payments. Provider-specific balances are tracked individually." action={<div className="flex gap-2"><button className={secondary}><Download size={14} className="mr-1 inline"/> Export CSV</button><button className={primary}><Plus size={14} className="mr-1 inline"/> Buy credits</button></div>}/>
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"><Metric label="AVAILABLE CREDITS" value="842,650" sub="Ready to use" icon={Wallet}/><Metric label="SPENT THIS MONTH" value="128,450" sub="Across all providers" icon={TrendingDown} color="#da9620"/><Metric label="ALLOCATED IN LEDGER" value="250,000" sub="Credit allocations" icon={Activity}/><Metric label="EXPIRING SOON" value="12,500" sub="Within next 30 days" icon={CalendarDays} color="#da9620"/></div>
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
      <Panel title="Allocation ledger" desc="A complete record of credit allocations and usage"><Table headers={["ID","Type","Description","Credits","Balance","Date"]} rows={[["CR-2048","Usage","AI task execution","−4,250","842,650","Dec 21, 2026"],["CR-2047","Top up","Growth credit pack","+250,000","846,900","Dec 20, 2026"],["CR-2046","Usage","Research agent","−2,180","596,900","Dec 19, 2026"],["CR-2045","Allocation","Workspace reserve","−25,000","599,080","Dec 18, 2026"],["CR-2044","Usage","Data analysis","−3,640","624,080","Dec 17, 2026"]]}/></Panel>
      <div className="space-y-4">
        <Panel title="Provider balances" desc="Provider usage is tracked separately"><div className="space-y-4">{[{n:"OpenAI",v:"425,000",c:"#16a26a",p:"50%"},{n:"Anthropic / Claude",v:"185,000",c:"#d97745",p:"35%"},{n:"Google / Gemini",v:"142,650",c:"#3b82f6",p:"25%"},{n:"Alibaba / Qwen",v:"90,000",c:"#645cff",p:"18%"}].map(x=><div key={x.n}><div className="flex justify-between text-[12px]"><b className="text-[#161822]">{x.n}</b><span className={muted}>{x.v}</span></div><div className="mt-2 h-1.5 rounded-full bg-[#f0f1f6]"><div className="h-1.5 rounded-full" style={{width:x.p,background:x.c}}/></div></div>)}</div><p className={`mt-4 text-[10px] ${muted}`}>Provider balances are not convertible 1:1.</p></Panel>
        <Panel title="Auto top-up" desc="Automatically replenish credits when balance is low"><div className="flex items-center justify-between"><span className="text-[12px] font-medium text-[#161822]">Enable auto top-up</span><button onClick={()=>setAuto(!auto)} className={`h-6 w-11 rounded-full p-1 ${auto?"bg-[#645cff]":"bg-[#d1d5db]"}`}><span className={`block h-4 w-4 rounded-full bg-white transition-transform ${auto?"translate-x-5":""}`}/></button></div><div className="mt-4 grid grid-cols-2 gap-3"><div><p className={`text-[10px] ${muted}`}>Threshold</p><b className="text-[15px] text-[#161822]">50,000</b></div><div><p className={`text-[10px] ${muted}`}>Top-up amount</p><b className="text-[15px] text-[#161822]">250,000</b></div></div></Panel>
      </div>
    </div>
  </div>;
}

export function PaymentMethodsDesign() {
  const [adding,setAdding]=useState(false);
  const [cards,setCards]=useState([{id:1,brand:"VISA",last:"4242",exp:"08/2028",def:true},{id:2,brand:"MC",last:"8819",exp:"02/2029",def:false}]);
  const [editing,setEditing]=useState(false);
  const [billing,setBilling]=useState(["Morgan Technologies Inc.","finance@morgantech.io","420 Market Street, Suite 900","San Francisco, CA 94111","United States","US-84-3920117"]);
  const [draft,setDraft]=useState(["","","","09/2029"]);
  const [info,setInfo]=useState(billing);
  return <div className="space-y-5">
    <Header eyebrow="BILLING" title="Payment Methods" desc="Cards used for credit purchases, task payments and infrastructure fees." action={<button className={primary} onClick={()=>setAdding(!adding)}><Plus size={14} className="mr-1 inline"/> Add card</button>}/>
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <Panel title="Saved cards" desc="Demo card vault · no real card numbers stored">
        {adding&&<div className="mb-4 space-y-2 rounded-lg border border-[#cfcaff] bg-[#f8f7ff] p-3"><div className="grid grid-cols-2 gap-2"><select className={input} value={draft[0]} onChange={e=>setDraft(d=>[e.target.value,d[1],d[2],d[3]])}><option value="">Card brand</option><option>Visa</option><option>Mastercard</option><option>Amex</option></select><input className={input} placeholder="Last 4 digits" maxLength={4} value={draft[1]} onChange={e=>setDraft(d=>[d[0],e.target.value,d[2],d[3]])}/><input className={input} placeholder="Cardholder" value={draft[2]} onChange={e=>setDraft(d=>[d[0],d[1],e.target.value,d[3]])}/><input className={input} placeholder="MM/YYYY" value={draft[3]} onChange={e=>setDraft(d=>[d[0],d[1],d[2],e.target.value])}/></div><button className={primary} onClick={()=>{if(draft[0]&&/^\\d{4}$/.test(draft[1])){setCards(c=>[...c,{id:Date.now(),brand:draft[0].toUpperCase(),last:draft[1],exp:draft[3],def:false}]);setDraft(["","","","09/2029"]);setAdding(false)}}}>Save demo card</button></div>}
        <div className="space-y-3">{cards.map(c=><div key={c.id} className="flex items-center justify-between gap-3 rounded-lg border border-[#e9ebf1] p-3"><div className="flex items-center gap-3"><span className="rounded-md bg-[#f1f2f9] px-3 py-2 text-[10px] font-bold">{c.brand}</span><div><b className="text-[13px] text-[#161822]">•••• {c.last}</b><p className={`text-[11px] ${muted}`}>Expires {c.exp}</p></div></div><div className="flex items-center gap-2">{c.def?<Badge green>Default</Badge>:<button className="text-[11px] font-medium text-[#645cff]" onClick={()=>setCards(cs=>cs.map(x=>({...x,def:x.id===c.id})))}>Make default</button>}<button onClick={()=>setCards(cs=>cs.filter(x=>x.id!==c.id))} className="text-[#9ca3af] hover:text-red-500"><Trash2 size={15}/></button></div></div>)}</div>
      </Panel>
      <Panel title="Billing information" desc="Details displayed on billing documents">
        <div className="space-y-3">{["Legal entity","Billing email","Address","City / region","Country","Tax ID"].map((label,i)=><div key={label} className="grid grid-cols-[110px_1fr] items-center gap-3 border-b border-[#f0f2f7] pb-2"><span className={`text-[11px] ${muted}`}>{label}</span>{editing?<input className={input} value={info[i]} onChange={e=>setInfo(v=>v.map((x,j)=>j===i?e.target.value:x))}/>:<span className="text-right text-[12px] font-medium text-[#161822]">{billing[i]}</span>}</div>)}</div>
        <button className={`${secondary} mt-4`} onClick={()=>{if(editing)setBilling(info);setEditing(!editing)}}>{editing?"Save billing details":"Edit billing details"}</button>
      </Panel>
    </div>
    <p className={`text-[11px] ${muted}`}>All card and billing actions on this page are local demo interactions only. No payment information is transmitted or stored.</p>
  </div>;
}

export function AgreementsDesign() {
  const [docs, setDocs] = useState([
    { id: "agr-1", title: "Master Services Agreement (MSA)", version: "v3.2", signedAt: "Jan 14, 2026", status: "Active", summary: "Governs workspace usage, SLA uptime guarantees (99.95%), and credit billing terms." },
    { id: "agr-2", title: "Data Processing Addendum (DPA)", version: "v2.4", signedAt: "Jan 14, 2026", status: "Active", summary: "Defines zero-training guarantees, encryption standards, and GDPR/CCPA subprocessor terms." },
    { id: "agr-3", title: "Private Server Security Baseline", version: "v1.1", signedAt: "—", status: "Pending Signature", summary: "Annual confirmation of dedicated VPC isolation and key rotation policy for SRV-1042-P1." }
  ]);
  const [previewDoc, setPreviewDoc] = useState<(typeof docs)[number] | null>(null);

  const signDocument = (id: string) => {
    const updated = docs.map((doc) => doc.id === id ? { ...doc, status: "Active", signedAt: "Dec 20, 2026" } : doc);
    setDocs(updated);
    const selected = updated.find((doc) => doc.id === id);
    if (selected) setPreviewDoc(selected);
  };

  const downloadSummary = () => {
    const lines = [
      "BAI WORKSPACE AGREEMENTS SUMMARY — Morgan Technologies",
      "==============================================================",
      ...docs.map((doc) => `${doc.title} (${doc.version}) | Status: ${doc.status} | Signed: ${doc.signedAt || "Pending"}`)
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "bai-agreements-summary.txt";
    link.click();
    URL.revokeObjectURL(url);
  };

  return <div className="space-y-5">
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#717a8e]">ACCOUNT</p>
      <h1 className="mt-1 text-[27px] font-semibold leading-tight tracking-[-0.025em] text-[#161822]">Agreements & Disclosures</h1>
      <p className="mt-1 text-[13.5px] text-[#717a8e]">Accepted documents, their versions, and the audit trail behind each acceptance.</p>
    </div>

    <div className="overflow-hidden rounded-[12px] border border-[#e9ebf1] bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-left">
          <thead><tr className="border-b border-[#e9ebf1] bg-[#f8f9fc] text-[11px] font-semibold uppercase tracking-[0.05em] text-[#717a8e]">
            <th className="px-5 py-3">Document</th><th className="px-4 py-3">Version</th><th className="px-4 py-3">Signed / Updated</th><th className="px-4 py-3">Status</th><th className="px-5 py-3 text-right"/>
          </tr></thead>
          <tbody className="divide-y divide-[#f0f2f7]">
            {docs.map((doc) => <tr key={doc.id} className="hover:bg-[#fafbfe]">
              <td className="px-5 py-4"><p className="text-[13px] font-semibold text-[#161822]">{doc.title}</p><p className="mt-0.5 max-w-md truncate text-[11.5px] text-[#717a8e]">{doc.summary}</p></td>
              <td className="px-4 py-4 text-[12.5px] text-[#717a8e]">{doc.version}</td>
              <td className="px-4 py-4 text-[12.5px] text-[#717a8e]">{doc.signedAt}</td>
              <td className="px-4 py-4"><span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ${doc.status === "Active" ? "bg-[#ecfdf5] text-[#16865b]" : "bg-[#fff7e8] text-[#b7791f]"}`}>{doc.status}</span></td>
              <td className="whitespace-nowrap px-5 py-4 text-right"><div className="inline-flex items-center gap-3">
                <button type="button" onClick={() => setPreviewDoc(doc)} className="text-[12.5px] font-medium text-[#4e5668] hover:text-[#645cff]">Preview</button>
                {doc.status !== "Active" && <button type="button" onClick={() => signDocument(doc.id)} className="rounded-md bg-[#645cff] px-2.5 py-1 text-[12px] font-semibold text-white hover:bg-[#534be6]">Sign & accept</button>}
              </div></td>
            </tr>)}
          </tbody>
        </table>
      </div>
    </div>

    {previewDoc && <div className="rounded-[12px] border border-[#cfcaff] bg-[#f7f6ff] p-5">
      <div className="flex items-start justify-between gap-3">
        <div><p className="text-[14px] font-semibold text-[#161822]">{previewDoc.title} ({previewDoc.version})</p><p className="mt-0.5 text-[11.5px] text-[#717a8e]">Status: {previewDoc.status} · Signed: {previewDoc.signedAt}</p></div>
        <button type="button" onClick={() => setPreviewDoc(null)} className="rounded-md p-1 text-[#717a8e] hover:bg-white hover:text-[#161822]" aria-label="Close document preview"><span className="text-lg leading-none">×</span></button>
      </div>
      <p className="mt-3 text-[13px] leading-relaxed text-[#4e5668]">{previewDoc.summary}</p>
      {previewDoc.status !== "Active" && <button type="button" onClick={() => signDocument(previewDoc.id)} className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#645cff] px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-[#534be6]"><FileText className="h-3.5 w-3.5"/> Accept & sign agreement</button>}
    </div>}

    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="rounded-[12px] border border-[#e9ebf1] bg-white p-5">
        <h2 className="text-[14.5px] font-semibold text-[#161822]">Acceptance record</h2>
        <p className="mt-0.5 text-[12px] text-[#717a8e]">What BAI stores when you accept a document</p>
        <ul className="mt-4 space-y-2 text-[12.5px] text-[#717a8e]">
          <li>• Your identity and workspace (Alex Morgan · Morgan Technologies)</li>
          <li>• Document name, version and hash of the accepted text</li>
          <li>• Date and time of acceptance (UTC)</li>
          <li>• The task or service the document relates to</li>
          <li>• Immutable audit entry retained for 13 months</li>
        </ul>
      </div>
      <div className="rounded-[12px] border border-[#e9ebf1] bg-white p-5">
        <h2 className="text-[14.5px] font-semibold text-[#161822]">Need a copy?</h2>
        <p className="mt-3 text-[12.5px] leading-relaxed text-[#717a8e]">Download a plain-text compliance summary of all accepted and pending workspace agreements.</p>
        <button type="button" onClick={downloadSummary} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-[8px] border border-[#e9ebf1] bg-white px-3.5 py-2 text-[12.5px] font-medium text-[#161822] hover:bg-[#f8f9fc]"><Download className="h-3.5 w-3.5"/> Download summary</button>
      </div>
    </div>
  </div>;
}

export function SecurityDesign() {
  const [twofa,setTwofa]=useState(true);
  const [sessions,setSessions]=useState(["Chrome · Linux desktop","Safari · iPhone"]);
  const [showDemo,setShowDemo]=useState(false);
  return <div className="space-y-5">
    <Header eyebrow="ACCOUNT" title="Security" desc="Authentication, sessions and access events for your workspace."/>
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <Panel title="Two-factor authentication" desc="An additional layer of protection for your account"><div className="flex items-center justify-between rounded-lg border border-[#e9ebf1] p-4"><div className="flex items-center gap-3"><span className="rounded-lg bg-[#ecfdf5] p-2 text-[#16a26a]"><ShieldCheck size={18}/></span><div><b className="text-[13px] text-[#161822]">Authenticator app</b><p className={`text-[11px] ${muted}`}>{twofa?"Enabled · last used 2 hours ago":"Disabled · turn on for protection"}</p></div></div><button onClick={()=>setTwofa(!twofa)} className={`h-6 w-11 rounded-full p-1 ${twofa?"bg-[#645cff]":"bg-[#d1d5db]"}`}><span className={`block h-4 w-4 rounded-full bg-white ${twofa?"translate-x-5":""}`}/></button></div><p className={`mt-3 text-[11px] ${muted}`}>SMS fallback and recovery codes can be configured from the authenticator setup flow.</p></Panel>
      <Panel title="Password" desc="Password controls · demo form only"><div className="space-y-3">{["Current password","New password (min 8 characters)","Confirm new password"].map(x=><label key={x} className="block text-[11px] font-medium text-[#4e5668]">{x}<input type="password" className={`${input} mt-1`} placeholder="••••••••"/></label>)}</div><button className={`${primary} mt-4`} onClick={()=>setShowDemo(true)}><KeyRound size={14} className="mr-1 inline"/> Update password</button>{showDemo&&<p className="mt-2 text-[11px] text-[#b7791f]">Demo only — no password has been changed.</p>}</Panel>
      <Panel title="Active sessions" desc="Review devices with access to this workspace"><div className="space-y-3">{sessions.map((s,i)=><div key={s} className="flex items-center justify-between gap-2 rounded-lg border border-[#e9ebf1] p-3"><div className="flex items-center gap-3"><Monitor size={17} className={muted}/><div><b className="text-[12px] text-[#161822]">{s}</b><p className={`text-[10px] ${muted}`}>{i===0?"Current session · Surat, India":"Last active yesterday"}</p></div></div>{i===0?<Badge green>Active</Badge>:<button className="text-[11px] font-medium text-red-500" onClick={()=>setSessions(v=>v.filter(x=>x!==s))}>Revoke</button>}</div>)}</div></Panel>
      <Panel title="Recent access events" desc="Authentication and permission activity"><div className="space-y-3">{[{t:"Permission change",d:"Agent requested additional write scope.",b:"Critical"},{t:"Failed authentication",d:"Multiple failed sign-in attempts detected.",b:"High"},{t:"MCP activity",d:"MCP endpoint returned 502 during retry.",b:"Review"},{t:"File access",d:"Agent accessed a selected workspace file.",b:"Medium"}].map(e=><div key={e.t} className="flex items-start justify-between gap-3 rounded-lg border border-[#e9ebf1] p-3"><div><b className="text-[12px] text-[#161822]">{e.t}</b><p className={`mt-1 text-[11px] ${muted}`}>{e.d}</p></div><Badge>{e.b}</Badge></div>)}</div></Panel>
    </div>
    <p className={`text-[11px] ${muted}`}>Security controls are visual demonstrations. No authentication, password or session changes are sent to the server.</p>
  </div>;
}

export function ProfileDesign() {
  type Profile = {
    name: string;
    email: string;
    companyName: string;
    phone: string;
    phoneDialCode: string;
    website: string;
    country: string;
    countryCode: string;
    companySize: string;
  };

  const countryOptions = useMemo(() => getCountryOptions(), []);
  const dialCodeOptions = useMemo(() => {
    return getCountryOptions()
      .slice()
      .sort((a, b) => {
        const na = Number(a.dialCode.slice(1));
        const nb = Number(b.dialCode.slice(1));
        return na - nb || a.name.localeCompare(b.name);
      });
  }, []);

  const countrySelectOptions = useMemo(
    () => countryOptions.map((c) => ({ value: c.code, label: c.name, keywords: `${c.code} ${c.dialCode}` })),
    [countryOptions],
  );
  const dialSelectOptions = useMemo(
    () => dialCodeOptions.map((c) => ({
      value: `${c.code}|${c.dialCode}`,
      label: `${flagEmoji(c.code)} ${c.name} (${c.dialCode})`,
      keywords: `${c.name} ${c.code} ${c.dialCode}`,
    })),
    [dialCodeOptions],
  );

  const [profile, setProfile] = useState<Profile>({
    name: "",
    email: "",
    companyName: "",
    phone: "",
    phoneDialCode: "",
    website: "",
    country: "",
    countryCode: "",
    companySize: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof Profile, string>>>({});

  const selectedDialValue = useMemo(() => {
    // Dial code is ambiguous across countries (e.g. +1). Only select when the ISO country is known.
    if (!profile.phoneDialCode || !profile.countryCode) return "";
    const exact = `${profile.countryCode}|${profile.phoneDialCode}`;
    return dialSelectOptions.some((o) => o.value === exact) ? exact : "";
  }, [dialSelectOptions, profile.countryCode, profile.phoneDialCode]);

  useEffect(() => {
    let active = true;

    fetch("/api/client/profile", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Unable to load profile.");
        if (active) {
          const next: Profile = {
            name: data.profile?.name ?? "",
            email: data.profile?.email ?? "",
            companyName: data.profile?.companyName ?? "",
            phone: data.profile?.phone ?? "",
            phoneDialCode: data.profile?.phoneDialCode ?? "",
            website: data.profile?.website ?? "",
            country: data.profile?.country ?? "",
            countryCode: data.profile?.countryCode ?? "",
            companySize: data.profile?.companySize ?? "",
          };
          if (!next.countryCode && next.country) {
            const match = countryOptions.find((c) => c.name.toLowerCase() === next.country.toLowerCase());
            if (match) {
              next.countryCode = match.code;
              next.country = match.name;
            }
          }
          setProfile(next);
        }
      })
      .catch((error) => {
        if (active) setFormError(error.message || "Unable to load profile.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [countryOptions]);

  const updateField = (field: keyof Profile, value: string) => {
    setProfile((current) => ({ ...current, [field]: value }));
    setFormError("");
    setFieldErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const handlePhoneChange = (rawValue: string) => {
    setProfile((current) => {
      const digits = sanitizeNationalNumberInput(rawValue);
      const maxLen = current.countryCode ? getMaxNationalNumberLength(current.countryCode) : 15;
      return { ...current, phone: digits.slice(0, maxLen) };
    });
    setFormError("");
    setFieldErrors((current) => {
      if (!current.phone) return current;
      const next = { ...current };
      delete next.phone;
      return next;
    });
  };

  const handleCountryChange = (countryCode: string) => {
    const selected = countryOptions.find((c) => c.code === countryCode);
    setProfile((current) => {
      if ((selected?.code ?? "") === current.countryCode && (selected?.dialCode ?? "") === current.phoneDialCode) {
        return current;
      }
      return {
        ...current,
        countryCode: selected?.code ?? "",
        country: selected?.name ?? "",
        // Keep dial code synchronized to the selected country (shared dial codes like +1 require ISO code).
        phoneDialCode: selected?.dialCode ?? "",
        phone: "",
      };
    });
    setFormError("");
    setFieldErrors((current) => {
      const next = { ...current };
      delete next.country;
      delete next.countryCode;
      delete next.phoneDialCode;
      delete next.phone;
      return next;
    });
  };

  const handleDialCodeChange = (value: string) => {
    // Value is "<ISO2>|<+dial>" from the dial selector (country-specific, not dial-code-only).
    if (!value) {
      setProfile((current) => ({ ...current, phoneDialCode: "", phone: "" }));
    } else {
      const [countryCode, dialCode] = value.split("|");
      const selectedCountry = countryOptions.find((c) => c.code === countryCode && c.dialCode === dialCode);
      setProfile((current) => {
        if (!selectedCountry) return current;
        if (current.countryCode === selectedCountry.code && current.phoneDialCode === selectedCountry.dialCode) {
          return current;
        }
        return {
          ...current,
          phoneDialCode: selectedCountry.dialCode,
          // Keep dial-code selection and profile country consistent.
          countryCode: selectedCountry.code,
          country: selectedCountry.name,
          phone: "",
        };
      });
    }
    setFormError("");
    setFieldErrors((current) => {
      const next = { ...current };
      delete next.phoneDialCode;
      delete next.phone;
      delete next.country;
      return next;
    });
  };

  const validate = (value: Profile) => {
    const errors: Partial<Record<keyof Profile, string>> = {};
    const companyName = value.companyName.trim();
    const name = value.name.trim();
    const phone = value.phone.trim().replace(/[\s()-]/g, "");
    const phoneDialCode = value.phoneDialCode.trim();
    const website = value.website.trim();
    const countryCode = value.countryCode.trim();
    const country = value.country.trim();

    if (!companyName) errors.companyName = "Company name is required.";
    else if (companyName.length < 2 || companyName.length > 160) errors.companyName = "Company name must be 2-160 characters.";
    else if (!isValidCompanyName(companyName)) errors.companyName = "Use letters, spaces, and common business punctuation (& . , ' - ( ) /) only.";

    if (!name) errors.name = "Primary contact is required.";
    else if (name.length < 2 || name.length > 120) errors.name = "Primary contact must be 2-120 characters.";
    else if (!isValidContactName(name)) errors.name = "Use letters, spaces, hyphens, and apostrophes only.";

    if (website) {
      try {
        const url = new URL(website);
        if (url.protocol !== "http:" && url.protocol !== "https:") errors.website = "Website must start with http:// or https://.";
        else if (!url.hostname.includes(".")) errors.website = "Enter a valid website domain.";
      } catch {
        errors.website = "Enter a valid URL (for example, https://example.com).";
      }
    }

    let selectedCountryOption: (typeof countryOptions)[number] | undefined;
    if (countryCode || country) {
      selectedCountryOption = countryOptions.find((c) => c.code === countryCode);
      if (!selectedCountryOption || (country && selectedCountryOption.name !== country)) {
        errors.country = "Select a country from the list.";
      }
    }

    if (phone || phoneDialCode) {
      if (!countryCode) errors.country = errors.country || "Select a country for the phone number.";
      if (!phoneDialCode) errors.phoneDialCode = "Select a dial code.";
      if (!phone) errors.phone = "Enter a phone number.";
      if (phone && !/^\d+$/.test(phone)) errors.phone = "Phone number may contain digits only.";

      if (selectedCountryOption && phoneDialCode && selectedCountryOption.dialCode !== phoneDialCode) {
        errors.phoneDialCode = "Dial code does not match the selected country.";
      }

      if (!errors.phone && !errors.phoneDialCode && !errors.country && selectedCountryOption) {
        const phoneResult = validateNationalPhoneForCountry(phone, selectedCountryOption.code, selectedCountryOption.dialCode);
        if ("error" in phoneResult) {
          errors.phone = phoneResult.error;
        }
      }
    }

    return errors;
  };

  const handleSave = async () => {
    const errors = validate(profile);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      const message = Object.values(errors)[0] || "Please fix the highlighted fields.";
      setFormError(message);
      notifyError(message);
      return;
    }

    setSaving(true);
    setFormError("");
    setFieldErrors({});
    const toastId = notifyLoading("Saving profile...");

    try {
      const response = await fetch("/api/client/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: profile.name.trim(),
          companyName: profile.companyName.trim(),
          phone: profile.phone.trim().replace(/[\s()-]/g, ""),
          phoneDialCode: profile.phoneDialCode.trim(),
          website: profile.website.trim(),
          country: profile.country,
          countryCode: profile.countryCode,
        }),
      });
      const data = await response.json();

      if (!response.ok) throw new Error(data.error || "Unable to save profile.");

      setProfile({
        name: data.profile?.name ?? "",
        email: data.profile?.email ?? "",
        companyName: data.profile?.companyName ?? "",
        phone: data.profile?.phone ?? "",
        phoneDialCode: data.profile?.phoneDialCode ?? "",
        website: data.profile?.website ?? "",
        country: data.profile?.country ?? "",
        countryCode: data.profile?.countryCode ?? "",
        companySize: data.profile?.companySize ?? "",
      });
      dismissToast(toastId);
      notifySuccess("Profile saved successfully.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to save profile.";
      setFormError(message);
      dismissToast(toastId);
      notifyError(message);
    } finally {
      setSaving(false);
    }
  };

  const selectedCountryDial = countryOptions.find((c) => c.code === profile.countryCode)?.dialCode;
  const fieldClass = (hasError?: boolean, readOnly?: boolean) =>
    `w-full rounded-[8px] border px-3 py-2 text-[13px] text-[#161822] outline-none focus:border-[#645cff] ${readOnly ? "bg-[#f8f9fc] text-[#717a8e]" : "bg-white"} ${hasError ? "border-[#f1b5b5] bg-[#fffafa]" : "border-[#e9ebf1]"}`;

  return <div className="space-y-5">
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#717a8e]">ACCOUNT</p>
      <h1 className="mt-1 text-[27px] font-semibold leading-tight tracking-[-0.025em] text-[#161822]">Organization Profile</h1>
      <p className="mt-1 text-[13.5px] text-[#717a8e]">Company details and the people with access to this workspace.</p>
    </div>

    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="rounded-[12px] border border-[#e9ebf1] bg-white p-5">
        <h2 className="text-[14.5px] font-semibold text-[#161822]">Company information</h2>

        {loading ? (
          <p className="mt-5 text-[13px] text-[#717a8e]">Loading profile...</p>
        ) : (
          <>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-[#4e5668]">Company name <span className="text-[#dc4c4c]">*</span></label>
                <input
                  type="text"
                  value={profile.companyName}
                  onChange={(event) => updateField("companyName", event.target.value)}
                  maxLength={160}
                  className={fieldClass(!!fieldErrors.companyName)}
                  aria-invalid={!!fieldErrors.companyName}
                />
                {fieldErrors.companyName && <p className="mt-1 text-[11px] text-[#dc4c4c]">{fieldErrors.companyName}</p>}
              </div>

              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-[#4e5668]">Primary contact <span className="text-[#dc4c4c]">*</span></label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  maxLength={120}
                  className={fieldClass(!!fieldErrors.name)}
                  aria-invalid={!!fieldErrors.name}
                />
                {fieldErrors.name && <p className="mt-1 text-[11px] text-[#dc4c4c]">{fieldErrors.name}</p>}
              </div>

              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-[#4e5668]">Email</label>
                <input
                  type="text"
                  value={profile.email}
                  readOnly
                  className={fieldClass(false, true)}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-[#4e5668]">Country</label>
                <SearchSelect
                  value={profile.countryCode}
                  onChange={handleCountryChange}
                  options={countrySelectOptions}
                  placeholder="Select country"
                  hasError={!!fieldErrors.country}
                  ariaLabel="Country"
                />
                {fieldErrors.country && <p className="mt-1 text-[11px] text-[#dc4c4c]">{fieldErrors.country}</p>}
              </div>

              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-[#4e5668]">Phone</label>
                <div className="flex min-w-0 gap-2">
                  <SearchSelect
                    value={selectedDialValue}
                    onChange={handleDialCodeChange}
                    options={dialSelectOptions}
                    placeholder="Code"
                    hasError={!!fieldErrors.phoneDialCode}
                    ariaLabel="Country dial code"
                    className="w-[140px] shrink-0 sm:w-[190px]"
                  />
                  <input
                    type="tel"
                    inputMode="numeric"
                    value={profile.phone}
                    onChange={(event) => handlePhoneChange(event.target.value)}
                    maxLength={profile.countryCode ? getMaxNationalNumberLength(profile.countryCode) : 15}
                    placeholder="Phone number"
                    className={fieldClass(!!fieldErrors.phone)}
                    aria-invalid={!!fieldErrors.phone}
                  />
                </div>
                {!fieldErrors.phone && !fieldErrors.phoneDialCode && profile.countryCode && selectedCountryDial && profile.phoneDialCode && profile.phoneDialCode !== selectedCountryDial && (
                  <p className="mt-1 text-[11px] text-[#b7791f]">Dial code differs from the selected country; it will be validated on save.</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-[#4e5668]">Website</label>
                <input
                  type="url"
                  value={profile.website}
                  onChange={(event) => updateField("website", event.target.value)}
                  maxLength={300}
                  placeholder="https://example.com"
                  className={fieldClass(!!fieldErrors.website)}
                  aria-invalid={!!fieldErrors.website}
                />
                {fieldErrors.website && <p className="mt-1 text-[11px] text-[#dc4c4c]">{fieldErrors.website}</p>}
              </div>
            </div>

            {formError && <p className="mt-3 text-[12px] font-medium text-[#dc4c4c]">{formError}</p>}

            <div className="mt-5 flex items-center gap-3">
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="rounded-[8px] bg-[#645cff] px-4 py-2 text-[12.5px] font-medium text-white hover:bg-[#534be6] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <span className="inline-flex items-center gap-2">
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Saving...
                  </span>
                ) : "Save changes"}
              </button>
            </div>
          </>
        )}
      </div>

      <div className="space-y-4">
        <div className="rounded-[12px] border border-[#e9ebf1] bg-white p-5">
          <h2 className="text-[14.5px] font-semibold text-[#161822]">Workspace plan</h2>
          <div className="mt-4 border-b border-[#f0f2f7] pb-3.5">
            <p className="text-[13px] font-medium text-[#161822]">Plan information unavailable</p>
            <p className="mt-1 text-[11.5px] text-[#717a8e]">Workspace subscription data is not connected yet.</p>
          </div>
        </div>

        <div className="rounded-[12px] border border-[#e9ebf1] bg-white p-5">
          <h2 className="text-[14.5px] font-semibold text-[#161822]">Workspace users</h2>
          <p className="mt-2 text-[12px] leading-5 text-[#717a8e]">
            Workspace membership and invitations are not connected to the backend yet.
          </p>
        </div>
      </div>
    </div>
  </div>;
}
