"use client";

import { useState } from "react";
import { Bell, Gauge, Shield, AlertTriangle } from "lucide-react";

function KpiCard({ label, value, sub, color, icon: Icon, percent }: {
  label: string; value: string; sub: string; color: string;
  icon: typeof Gauge; percent: number;
}) {
  return (
    <div className="rounded-[12px] border border-[#e9ebf1] bg-white p-4">
      <div className="flex items-start justify-between">
        <p className="text-[10.5px] font-semibold tracking-[0.055em] text-[#717a8e]">{label}</p>
        <span className="flex h-8 w-8 items-center justify-center rounded-[9px]" style={{ backgroundColor: `${color}15`, color }}>
          <Icon size={16} />
        </span>
      </div>
      <p className="mt-2 text-[25px] font-semibold tracking-[-0.03em] text-[#161822]">{value}</p>
      <p className="mt-0.5 text-[11.5px] text-[#717a8e]">{sub}</p>
      <div className="mt-3 h-[3px] overflow-hidden rounded-full bg-[#f0f2f7]">
        <div className="h-full rounded-full" style={{ width: `${percent}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}

const recentAlerts = [
  { id: "a1", title: "Usage warning — 80% threshold reached", message: "Your workspace has used 66,400 of 75,000 monthly tokens.", timestamp: "Dec 18, 2026" },
  { id: "a2", title: "Monthly usage summary", message: "Your monthly token usage summary is ready.", timestamp: "Dec 15, 2026" },
  { id: "a3", title: "Usage milestone — 50% reached", message: "Your workspace crossed the 50% usage milestone.", timestamp: "Dec 12, 2026" },
];

export default function UsageThresholdsDesign() {
  const [allowance, setAllowance] = useState(75000);
  const [hardLimit, setHardLimit] = useState(100);
  const [milestones, setMilestones] = useState([50, 80, 95]);
  const [notifyInApp, setNotifyInApp] = useState(true);
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const used = 66400;
  const pct = Math.min(100, Math.round((used / Math.max(1, allowance)) * 100));

  function toggleMilestone(value: number) {
    setMilestones((previous) =>
      previous.includes(value)
        ? previous.filter((item) => item !== value)
        : [...previous, value].sort((a, b) => a - b)
    );
  }

  function saveSettings() {
    if (allowance < 1000) {
      setError("Monthly allowance must be at least 1,000 tokens.");
      return;
    }
    if (hardLimit < 50 || hardLimit > 200) {
      setError("Hard limit percentage must be between 50% and 200%.");
      return;
    }
    setError("");
    setFeedback("Thresholds saved for the current billing period.");
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#717a8e]">COST CONTROL</p>
        <h1 className="mt-1 text-[27px] font-semibold leading-tight tracking-[-0.025em] text-[#161822]">Usage Thresholds</h1>
        <p className="mt-1 max-w-2xl text-[13.5px] text-[#717a8e]">
          Automated usage summaries are sent at your selected milestones, once per billing period. Set the allowance and hard limit below.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="USED THIS PERIOD" value={used.toLocaleString()} sub={`${pct}% of allowance`} color="#da9620" percent={pct} icon={Gauge} />
        <KpiCard label="MONTHLY ALLOWANCE" value={allowance.toLocaleString()} sub="tokens" color="#645cff" percent={45} icon={Gauge} />
        <KpiCard label="AUTOMATED ALERTS" value={milestones.length ? `${milestones.join(" · ")}%` : "Off"} sub="usage summaries" color="#da9620" percent={50} icon={Bell} />
        <KpiCard label="HARD LIMIT" value={`${hardLimit}%`} sub="tasks pause above this" color="#dc4c4c" percent={Math.min(100, Math.round(hardLimit / 2))} icon={Shield} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="rounded-[12px] border border-[#e9ebf1] bg-white p-5">
          <h2 className="text-[14.5px] font-semibold text-[#161822]">Current period</h2>
          <p className="mt-0.5 text-[12px] text-[#717a8e]">Consumption against your allowance</p>
          <div className="mt-6 flex items-baseline justify-between gap-2">
            <p className="text-[28px] font-semibold tracking-[-0.02em] text-[#161822] tabular-nums">{used.toLocaleString()}</p>
            <p className="text-[12.5px] text-[#717a8e] tabular-nums">of {allowance.toLocaleString()} tokens</p>
          </div>
          <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#f0f2f7]">
            <div className={`h-full rounded-full transition-all ${pct >= hardLimit ? "bg-[#dc4c4c]" : pct >= 80 ? "bg-[#da9620]" : "bg-[#645cff]"}`} style={{ width: `${pct}%` }} />
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#717a8e]">
            <span>0</span>
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-[#da9620]" />80% warning</span>
              <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-[#dc4c4c]" />{hardLimit}% hard limit</span>
            </div>
            <span>{allowance.toLocaleString()}</span>
          </div>
          <div className="mt-5 flex flex-col gap-3 rounded-[10px] border border-[#fde68a] bg-[#fffbeb]/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 flex-1 items-center gap-2 text-[12px] text-[#717a8e]">
              <AlertTriangle className="h-4 w-4 shrink-0 text-[#da9620]" />
              <span>{pct >= 80 ? "You have passed the 80% warning threshold. Raise the allowance or buy credits to avoid interruption." : `You are at ${pct}% of your configured monthly allowance.`}</span>
            </div>
            <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium ${pct >= hardLimit ? "bg-[#fef2f2] text-[#dc4c4c]" : pct >= 80 ? "bg-[#fffbeb] text-[#b7791f]" : "bg-[#ecfdf5] text-[#16845a]"}`}>
              {pct >= hardLimit ? "Failed" : pct >= 80 ? "Near Limit" : "Active"}
            </span>
          </div>
        </div>
        <div className="rounded-[12px] border border-[#e9ebf1] bg-white p-5">
          <h2 className="text-[14.5px] font-semibold text-[#161822]">Threshold settings</h2>
          <p className="mt-0.5 text-[12px] text-[#717a8e]">Configure your usage notifications</p>

          <div className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-[12px] font-medium text-[#343849]">Monthly allowance (tokens)</label>
              <input type="number" value={allowance} onChange={(e) => setAllowance(Number(e.target.value))} className="h-9 w-full rounded-[7px] border border-[#e1e4ec] px-3 text-[13px] text-[#161822] outline-none focus:border-[#645cff]" />
            </div>

            <div>
              <label className="mb-2 block text-[12px] font-medium text-[#343849]">Automated summary alerts</label>
              <div className="flex gap-2">
                {[50, 80, 95].map((value) => (
                  <button key={value} type="button" onClick={() => toggleMilestone(value)} className={`flex-1 rounded-[7px] border py-2 text-[12px] font-medium ${milestones.includes(value) ? "border-[#645cff] bg-[#f2f1ff] text-[#645cff]" : "border-[#e1e4ec] text-[#717a8e] hover:bg-[#f8f9fc]"}`}>
                    {value}%
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[12px] font-medium text-[#343849]">Hard limit (%)</label>
              <input type="number" value={hardLimit} onChange={(e) => setHardLimit(Number(e.target.value))} className="h-9 w-full rounded-[7px] border border-[#e1e4ec] px-3 text-[13px] text-[#161822] outline-none focus:border-[#645cff]" />
              <p className="mt-1 text-[11px] text-[#9299a9]">Tasks pause when usage reaches this limit.</p>
            </div>

            <div>
              <label className="mb-2 block text-[12px] font-medium text-[#343849]">Notify me by</label>
              <label className="flex cursor-pointer items-center gap-2.5 py-1 text-[12px] text-[#555d70]">
                <input type="checkbox" checked={notifyInApp} onChange={(e) => setNotifyInApp(e.target.checked)} className="h-3.5 w-3.5 accent-[#645cff]" />
                In-app notification
              </label>
              <label className="flex cursor-pointer items-center gap-2.5 py-1 text-[12px] text-[#555d70]">
                <input type="checkbox" checked={notifyEmail} onChange={(e) => setNotifyEmail(e.target.checked)} className="h-3.5 w-3.5 accent-[#645cff]" />
                Email
              </label>
            </div>

            {error && <p className="text-[12px] font-medium text-[#dc4c4c]">{error}</p>}
            <button type="button" onClick={saveSettings} className="w-full rounded-[8px] bg-[#645cff] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#534be6]">
              Save thresholds
            </button>
            <button type="button" onClick={() => setFeedback("Test alert preview generated.")} className="w-full text-center text-[12px] font-medium text-[#645cff] hover:text-[#534be6]">
              Send a test alert
            </button>
            {feedback && <p className="text-center text-[11.5px] font-medium text-[#16a26a]">{feedback}</p>}
          </div>
        </div>
      </div>

      <div className="rounded-[12px] border border-[#e9ebf1] bg-white p-5">
        <h2 className="text-[14.5px] font-semibold text-[#161822]">Recent usage alerts</h2>
        <p className="mt-0.5 text-[12px] text-[#717a8e]">Automated warnings sent to your workspace</p>
        <div className="mt-4 divide-y divide-[#f0f2f7]">
          {recentAlerts.map((alert) => (
            <div key={alert.id} className="flex flex-wrap items-start justify-between gap-2 py-3.5 first:pt-1 last:pb-1">
              <div>
                <p className="text-[13px] font-semibold text-[#161822]">{alert.title}</p>
                <p className="mt-0.5 text-[12px] text-[#717a8e]">{alert.message}</p>
              </div>
              <span className="shrink-0 text-[11.5px] text-[#717a8e]">{alert.timestamp}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
