"use client";

import { useMemo, useState } from "react";
import { Download, Coins, Activity, Bot, Wallet } from "lucide-react";

const history = [
  { month: "Jan", tokens: 24800 }, { month: "Feb", tokens: 29200 },
  { month: "Mar", tokens: 33600 }, { month: "Apr", tokens: 31400 },
  { month: "May", tokens: 38900 }, { month: "Jun", tokens: 45200 },
  { month: "Jul", tokens: 42000 }, { month: "Aug", tokens: 58500 },
  { month: "Sep", tokens: 52000 }, { month: "Oct", tokens: 78200 },
  { month: "Nov", tokens: 86400 }, { month: "Dec", tokens: 66400 },
];

const agents = [
  { name: "GPT Operations", tokens: 24500 },
  { name: "Claude Business", tokens: 19800 },
  { name: "Qwen Business", tokens: 12400 },
  { name: "NeuralWorks", tokens: 7000 },
  { name: "Gemini Analyst", tokens: 2700 },
];

const providers = [
  { name: "OpenAI", value: 24500, color: "#645cff" },
  { name: "Anthropic", value: 19800, color: "#d97745" },
  { name: "Qwen", value: 12400, color: "#0f9b8e" },
  { name: "NeuralWorks", value: 7000, color: "#4285f4" },
  { name: "Google", value: 2700, color: "#e3a33b" },
];

const tasks = [
  { id: "TSK-4821", agent: "Claude Business Assistant", tokens: 12500, cost: 14 },
  { id: "TSK-4820", agent: "GPT Operations Agent", tokens: 15000, cost: 14.1 },
  { id: "TSK-4819", agent: "Claude Business Assistant", tokens: 7300, cost: 8.22 },
  { id: "TSK-4818", agent: "Gemini Document Analyst", tokens: 2700, cost: 0.62 },
  { id: "TSK-4817", agent: "NeuralWorks Forecast Agent", tokens: 7000, cost: 11.05 },
  { id: "TSK-4816", agent: "GPT Operations Agent", tokens: 9500, cost: 8.98 },
  { id: "TSK-4815", agent: "Qwen Business Agent", tokens: 12400, cost: 1.4 },
];

const number = (n: number) => n.toLocaleString("en-US");

function Kpi({ label, value, sub, icon: Icon, tint, accent }: {
  label: string; value: string; sub: string;
  icon: typeof Coins; tint: string; accent: string;
}) {
  return (
    <div className="rounded-[12px] border border-[#e9ebf1] bg-white p-5">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#717a8e]">{label}</p>
        <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${tint} ${accent}`}>
          <Icon className="h-3.5 w-3.5" />
        </span>
      </div>
      <p className="mt-3 text-[25px] font-semibold leading-tight tracking-[-0.03em] text-[#161822]">{value}</p>
      <p className="mt-1 text-[12px] text-[#717a8e]">{sub}</p>
    </div>
  );
}

export default function UsageDesign() {
  const [range, setRange] = useState("6M");
  const chart = useMemo(
    () => history.slice(range === "3M" ? -3 : range === "6M" ? -6 : 0),
    [range]
  );
  const max = Math.max(...chart.map((d) => d.tokens));
  const points = chart.map((d, i) =>
    `${(i / Math.max(chart.length - 1, 1)) * 100},${100 - (d.tokens / (max * 1.15)) * 100}`
  ).join(" ");

  const providerTotal = providers.reduce((s, p) => s + p.value, 0);
  let offset = 0;
  const rings = providers.map((p) => {
    const start = offset;
    const portion = (p.value / providerTotal) * 100;
    offset += portion;
    return { ...p, start, portion };
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#717a8e]">DATA &amp; ACCESS</p>
          <h1 className="mt-1 text-[27px] font-semibold leading-tight tracking-[-0.025em] text-[#161822]">Usage &amp; Token Consumption</h1>
          <p className="mt-1 text-[13.5px] text-[#717a8e]">Where your credits go — by task, agent, provider and month.</p>
        </div>
        <button type="button" className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#e5e7ef] bg-white px-3.5 text-[12px] font-semibold text-[#4e5668] shadow-sm">
          <Download size={14} /> Export CSV
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="TOKENS THIS MONTH" value="66,400" sub="across 7 tasks" icon={Coins} tint="bg-[#efeeff]" accent="text-[#645cff]" />
        <Kpi label="AVERAGE PER TASK" value="9,486" sub="incl. retries" icon={Activity} tint="bg-[#efeeff]" accent="text-[#645cff]" />
        <Kpi label="MOST USED AGENT" value="GPT Operations" sub="36.9% of consumption" icon={Bot} tint="bg-[#e8f7f0]" accent="text-[#15966a]" />
        <Kpi label="ESTIMATED SPEND" value="$58.37" sub="tracked executions" icon={Wallet} tint="bg-[#fff5e5]" accent="text-[#d18b24]" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="min-w-0 rounded-[12px] border border-[#e9ebf1] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[14.5px] font-semibold text-[#161822]">Monthly token consumption</h2>
              <p className="mt-0.5 text-[12px] text-[#717a8e]">
                {range === "3M" ? "Last 3 months" : range === "6M" ? "Last 6 months" : "All 12 months"}
              </p>
            </div>
            <div className="inline-flex rounded-lg border border-[#e9ebf1] bg-[#f8f9fc] p-0.5">
              {["3M", "6M", "All"].map((r) => (
                <button key={r} type="button" onClick={() => setRange(r)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold ${range === r ? "bg-white text-[#161822] shadow-sm" : "text-[#717a8e]"}`}>
                  {r}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-5 h-[230px]">
            <div className="flex h-full">
              <div className="flex flex-col justify-between pb-7 pr-3 text-right text-[10px] text-[#8a93a3]">
                <span>100k</span><span>75k</span><span>50k</span><span>25k</span><span>0</span>
              </div>
              <div className="relative min-w-0 flex-1 pb-7">
                <div className="absolute inset-x-0 bottom-7 top-0 flex flex-col justify-between">
                  {[0, 1, 2, 3, 4].map((n) => <div key={n} className="border-t border-dashed border-[#edf0f5]" />)}
                </div>
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-[calc(100%-28px)] w-full overflow-visible">
                  <defs>
                    <linearGradient id="usageFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#645cff" stopOpacity=".18" />
                      <stop offset="100%" stopColor="#645cff" stopOpacity=".01" />
                    </linearGradient>
                  </defs>
                  <polygon points={`0,100 ${points} 100,100`} fill="url(#usageFill)" />
                  <polyline points={points} fill="none" stroke="#645cff" strokeWidth="1.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
                </svg>
                <div className="absolute inset-x-0 bottom-0 flex justify-between text-[10px] text-[#8a93a3]">
                  {chart.map((d) => <span key={d.month}>{d.month}</span>)}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="min-w-0 rounded-[12px] border border-[#e9ebf1] bg-white p-5">
          <h2 className="text-[14.5px] font-semibold text-[#161822]">Consumption by agent</h2>
          <p className="mt-0.5 text-[12px] text-[#717a8e]">Tokens attributed per agent</p>
          <div className="mt-5 space-y-[17px] pt-1">
            {agents.map((a) => (
              <div key={a.name} className="grid grid-cols-[104px_minmax(0,1fr)_54px] items-center gap-3">
                <span className="truncate text-[11px] text-[#717a8e]">{a.name}</span>
                <div className="h-[13px] overflow-hidden rounded-r bg-[#f0efff]">
                  <div className="h-full rounded-r bg-[#645cff]" style={{ width: `${(a.tokens / 26000) * 100}%` }} />
                </div>
                <span className="text-right text-[11px] font-medium tabular-nums text-[#4e5668]">{(a.tokens / 1000).toFixed(1)}k</span>
              </div>
            ))}
          </div>
          <div className="mt-7 flex justify-between border-t border-[#f0f2f7] pt-3 text-[11px] text-[#8a93a3]">
            <span>0</span><span>5k</span><span>10k</span><span>15k</span><span>20k</span><span>25k</span>
          </div>
        </section>

        <section className="min-w-0 rounded-[12px] border border-[#e9ebf1] bg-white p-5">
          <h2 className="text-[14.5px] font-semibold text-[#161822]">Consumption by provider</h2>
          <p className="mt-0.5 text-[12px] text-[#717a8e]">Provider-specific usage units converted to tokens</p>
          <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row sm:justify-around">
            <div className="relative h-[180px] w-[180px] shrink-0 rounded-full"
              style={{ background: `conic-gradient(${rings.map((p) => `${p.color} ${p.start}% ${p.start + p.portion}%`).join(", ")})` }}>
              <div className="absolute inset-[26px] flex flex-col items-center justify-center rounded-full bg-white">
                <span className="text-[21px] font-semibold text-[#161822]">66.4k</span>
                <span className="text-[10px] text-[#8a93a3]">Total tokens</span>
              </div>
            </div>
            <div className="w-full max-w-[210px] space-y-2.5">
              {providers.map((p) => (
                <div key={p.name} className="flex items-center justify-between text-[12.5px]">
                  <span className="flex items-center gap-2 text-[#717a8e]">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: p.color }} />{p.name}
                  </span>
                  <span className="font-semibold tabular-nums text-[#161822]">{number(p.value)}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="overflow-hidden rounded-[12px] border border-[#e9ebf1] bg-white">
          <div className="px-5 pb-3 pt-5">
            <h2 className="text-[14.5px] font-semibold text-[#161822]">Cost per task</h2>
            <p className="mt-0.5 text-[12px] text-[#717a8e]">AI service cost only — infrastructure billed separately</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[440px] border-collapse text-left">
              <thead>
                <tr className="border-y border-[#e9ebf1] bg-[#f8f9fc] text-[10.5px] font-semibold uppercase tracking-[0.05em] text-[#717a8e]">
                  <th className="px-5 py-2">Task</th><th className="px-3 py-2">Agent</th>
                  <th className="px-3 py-2 text-right">Tokens</th><th className="px-5 py-2 text-right">Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0f2f7]">
                {tasks.map((t) => (
                  <tr key={t.id} className="hover:bg-[#fafbfe]">
                    <td className="px-5 py-2.5 font-mono text-[12px] text-[#717a8e]">{t.id}</td>
                    <td className="px-3 py-2.5 text-[12.5px] font-medium text-[#161822]">{t.agent}</td>
                    <td className="px-3 py-2.5 text-right text-[12px] tabular-nums text-[#4e5668]">{number(t.tokens)}</td>
                    <td className="px-5 py-2.5 text-right text-[12.5px] font-medium tabular-nums text-[#161822]">${t.cost.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
