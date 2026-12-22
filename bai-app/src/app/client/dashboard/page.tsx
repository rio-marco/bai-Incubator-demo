import Link from "next/link";
import ClientSidebar from "@/components/client/client-sidebar";
import { getCurrentSession } from "@/lib/session";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models/User";
import {
  Search, Bell, ChevronDown, Plug, Plus, Coins, CheckCircle2,
  Bot, Clock, RefreshCw, ArrowUpRight, Upload, Server
} from "lucide-react";

const metrics = [
  { label: "AVAILABLE BAI CREDITS", value: "400,000", note: "≈ 34 average tasks", icon: Coins, color: "purple", progress: "38%" },
  { label: "CONNECTED SYSTEMS", value: "4", note: "QuickBooks, HubSpot, Drive", icon: Plug, color: "green", progress: "38%" },
  { label: "TOTAL AI TASKS", value: "20", note: "lifetime executions", icon: Bot, color: "purple", progress: "38%" },
  { label: "COMPLETED TASKS", value: "13", note: "delivered results", icon: CheckCircle2, color: "green", progress: "38%" },
  { label: "PENDING REVIEWS", value: "2", note: "awaiting your decision", icon: Clock, color: "orange", progress: "38%" },
  { label: "ACTIVE RECURRING TASKS", value: "2", note: "running on schedule", icon: RefreshCw, color: "purple", progress: "38%" },
];

const metricTheme: Record<string, { tile: string; bar: string }> = {
  purple: { tile: "bg-[#f0effe] text-[#6059f9]", bar: "bg-[#6059f9]" },
  green: { tile: "bg-[#e9f7f2] text-[#00a26c]", bar: "bg-[#00a26c]" },
  orange: { tile: "bg-[#fdf4e3] text-[#e09c37]", bar: "bg-[#e09c37]" },
};

const agents = [
  { initials: "AN", name: "Claude Business Assistant", provider: "Anthropic / Claude · Private server", tasks: "4", tokens: "44,800", spend: "$44.82", color: "bg-[#e1785c]" },
  { initials: "OP", name: "GPT Operations Agent", provider: "OpenAI · Private server", tasks: "2", tokens: "24,500", spend: "$23.08", color: "bg-[#00a380]" },
  { initials: "GO", name: "Gemini Document Analyst", provider: "Google / Gemini · General security", tasks: "1", tokens: "2,700", spend: "$0.62", color: "bg-[#2c84ef]" },
  { initials: "NE", name: "NeuralWorks Forecast Agent", provider: "NeuralWorks AI · Private server", tasks: "1", tokens: "7,000", spend: "$11.05", color: "bg-[#00a5a3]" },
  { initials: "AL", name: "Qwen Business Agent", provider: "Alibaba / Qwen · General security", tasks: "1", tokens: "12,400", spend: "$1.40", color: "bg-[#6b59f0]" },
  { initials: "DE", name: "DeepSeek Data Processor", provider: "DeepSeek · General security", tasks: "1", tokens: "0", spend: "$0.95", color: "bg-[#2c84ef]" },
];

const tasks = [
  { id: "TSK-4887", description: "Audit the sales pipeline: flag stale deals, missing next steps...", agent: "Claude Business Assistant", environment: "Private", tokens: "12,500", status: "Awaiting Client Review", started: "Dec 14, 2026" },
  { id: "TSK-4847", description: "Audit the sales pipeline: flag stale deals, missing next steps...", agent: "Claude Business Assistant", environment: "Private", tokens: "12,500", status: "Accepted", started: "Dec 14, 2026" },
  { id: "TSK-4821", description: "Review all unpaid invoices from the last 30 days, identify overdue customers, calculate outstanding balances, and prepare a financial summary.", agent: "Claude Business Assistant", environment: "Private", tokens: "12,500", status: "Awaiting Client Review", started: "Dec 10, 2026" },
  { id: "TSK-4820", description: "Audit Q3 pipeline hygiene: flag stale deals, missing next steps...", agent: "GPT Operations Agent", environment: "Private", tokens: "15,000", status: "Completed", started: "Dec 8, 2026" },
  { id: "TSK-4819", description: "Categorise every expense from the prior month and post a summary...", agent: "Claude Business Assistant", environment: "Private", tokens: "7,300", status: "Running", started: "Dec 10, 2026" },
];

const statusTheme: Record<string, { pill: string; dot: string }> = {
  "Awaiting Client Review": { pill: "border-[#f3dfbb] bg-[#fdf4e3] text-[#b2751c]", dot: "bg-[#e09c37]" },
  "Accepted": { pill: "border-[#c5ebdf] bg-[#e9f7f2] text-[#008a60]", dot: "bg-[#00a26c]" },
  "Completed": { pill: "border-[#c5ebdf] bg-[#e9f7f2] text-[#008a60]", dot: "bg-[#00a26c]" },
  "Running": { pill: "border-[#dcd8ff] bg-[#efeeff] text-[#5b50e8]", dot: "bg-[#6059f9]" },
};

const notifications = [
  { tone: "bg-[#6059f9]", title: "Task started", body: "Claude Business Assistant is executing TSK-4887.", time: "Dec 14, 2026, 12:54 PM" },
  { tone: "bg-[#6059f9]", title: "System connected", body: "Slack is now available to your AI tasks.", time: "Dec 14, 2026, 12:18 PM" },
  { tone: "bg-[#6059f9]", title: "Result accepted", body: "TSK-4847 was accepted and closed.", time: "Dec 14, 2026, 11:41 AM" },
  { tone: "bg-[#e09c37]", title: "Token usage summary — 95% of your monthly allowance reached", body: "You have used 78,900 of 75,000 tokens this period (105%, critical usage). Raise the allowance or buy credits to avoid the hard limit.", time: "Dec 14, 2026, 11:40 AM" },
];

function initialsFor(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "U";
  return parts.slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("");
}

export default async function ClientDashboardPage() {
  const session = await getCurrentSession();
  let userName = "";

  if (session?.panel === "client") {
    await connectDB();
    const user = await User.findById(session.sub).select("name").lean();
    userName = user?.name?.trim() ?? "";
  }

  const firstName = userName.split(/\s+/).filter(Boolean)[0];
  const userInitials = initialsFor(userName);

  return (
    <div className="min-h-screen bg-[#f7f8fc]">
      <ClientSidebar />

      <header className="fixed left-[252px] right-0 top-0 z-20 flex h-[56px] items-center justify-between border-b border-[#e9ebf1] bg-white px-8">
        <div className="flex h-8 w-[383px] items-center gap-2 rounded-[10px] border border-[#e9edf2] bg-[#f6f7fb] px-3 text-[#8a93a3]">
          <Search size={15} />
          <span className="text-[13px]">Search tasks, agents, clients...</span>
        </div>
        <div className="mr-[7px] flex items-center gap-[15px]">
          <span className="flex items-center gap-1.5 rounded-full border border-[#e9ebf1] bg-[#f6f7fb] px-[10px] py-[5px] text-[10.5px] font-medium text-[#5b6474]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#00a26c]" />
            Demo data
          </span>
          <button type="button" className="relative text-[#707a8c]" aria-label="Notifications">
            <Bell size={17} />
            <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-[#e64d50]" />
          </button>
          <button type="button" className="ml-1 flex items-center gap-1.5 text-[#707a8c]" aria-label="Account menu">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#efeeff] text-[10px] font-semibold text-[#6059f9]">{userInitials}</span>
            <ChevronDown size={13} />
          </button>
        </div>
      </header>

      <main className="ml-[252px] min-h-screen px-6 pb-12 pt-[56px]">
        <div className="mx-auto max-w-[1296px] pt-8">
          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#707a8c]">MORGAN TECHNOLOGIES</p>
              <h1 className="mt-2 text-[28px] font-bold leading-tight tracking-tight text-[#161821]">Welcome back{firstName ? `, ${firstName}` : ""}.</h1>
              <p className="mt-2 text-[14px] text-[#707a8c]">Your AI workspace is ready. Start a task, review results, or connect another business system.</p>
            </div>
            <div className="flex gap-2.5">
              <Link href="/client/connections" className="flex h-10 items-center gap-2 rounded-[10px] border border-[#e1e4ec] bg-white px-4 text-[13px] font-semibold text-[#2b3340] transition hover:bg-[#fafbff]">
                <Plug size={15} /> Connect system
              </Link>
              <Link href="/client/new-task" className="flex h-10 items-center gap-2 rounded-[10px] bg-[#6059f9] px-4 text-[13px] font-semibold text-white transition hover:bg-[#554de6]">
                <Plus size={15} /> Start new task
              </Link>
            </div>
          </div>

          <div className="mb-[18px] flex flex-col gap-3 rounded-[14px] border border-[#dcd8fb] bg-[#f1f2fc] px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[14px] font-semibold text-[#161821]">Finish setting up your workspace</p>
              <p className="mt-1 text-[12.5px] text-[#707a8c]">Two quick steps — confirm your security baseline and add a payment method.</p>
            </div>
            <button type="button" className="flex h-9 shrink-0 items-center gap-1.5 self-start rounded-[10px] bg-[#6059f9] px-4 text-[12px] font-semibold text-white transition hover:bg-[#554de6] sm:self-auto">
              Continue setup <ArrowUpRight size={14} />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-x-[15px] gap-y-[14px] sm:grid-cols-2 xl:grid-cols-3">
            {metrics.map((item) => {
              const Icon = item.icon;
              const theme = metricTheme[item.color];
              return (
                <div key={item.label} className="flex min-h-[150px] flex-col rounded-[14px] border border-[#e9ebf1] bg-white p-5">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.02em] text-[#707a8c]">{item.label}</p>
                    <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${theme.tile}`}>
                      <Icon size={14} />
                    </span>
                  </div>
                  <p className="mt-3 text-[24px] font-bold leading-none tracking-tight text-[#161821]">{item.value}</p>
                  <p className="mt-2 text-[12.5px] text-[#707a8c]">{item.note}</p>
                  <div className="mt-auto pt-4">
                    <div className="h-[4px] rounded-full bg-[#eef0f6]">
                      <div className={`h-full rounded-full ${theme.bar}`} style={{ width: item.progress }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <section className="mt-4 overflow-hidden rounded-[14px] border border-[#e9ebf1] bg-white">
            <div className="flex items-center justify-between gap-4 border-b border-[#e9ebf1] px-5 py-[16.5px]">
              <div>
                <h2 className="text-[16px] font-bold leading-5 text-[#161821]">Active AI agents</h2>
                <p className="mt-1 text-[13px] leading-4 text-[#707a8c]">Agents currently deployed in your workspace</p>
              </div>
              <Link href="/client/marketplace" className="flex shrink-0 items-center gap-1 text-[13px] font-medium text-[#6059f9] hover:underline">
                Browse marketplace <ArrowUpRight size={14} />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-x-4 gap-y-[13px] px-5 pb-5 pt-[21px] md:grid-cols-2 xl:grid-cols-3">
              {agents.map((agent) => (
                <div key={agent.name} className="rounded-xl border border-[#e9ebf1] p-4">
                  <div className="flex items-start gap-2.5">
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white ${agent.color}`}>{agent.initials}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-semibold leading-4 text-[#161821]">{agent.name}</p>
                      <p className="mt-0.5 truncate text-[11px] leading-[14px] text-[#707a8c]">{agent.provider}</p>
                    </div>
                    <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#c5ebdf] bg-[#e9f7f2] px-2.5 py-1 text-[11px] font-medium text-[#008a60]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#00a26c]" /> Active
                    </span>
                  </div>
                  <div className="mt-[13px] grid grid-cols-3 border-t border-[#e9ebf1] pt-[9px]">
                    <div>
                      <p className="text-[11px] leading-[15px] text-[#707a8c]">Tasks</p>
                      <p className="mt-0.5 text-[13px] font-semibold leading-[15px] text-[#161821]">{agent.tasks}</p>
                    </div>
                    <div>
                      <p className="text-[11px] leading-[15px] text-[#707a8c]">Tokens</p>
                      <p className="mt-0.5 text-[13px] font-semibold leading-[15px] text-[#161821]">{agent.tokens}</p>
                    </div>
                    <div>
                      <p className="text-[11px] leading-[15px] text-[#707a8c]">Spend</p>
                      <p className="mt-0.5 text-[13px] font-semibold leading-[15px] text-[#161821]">{agent.spend}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <div className="mt-[17px] grid grid-cols-1 gap-4 xl:grid-cols-3">
            <section className="overflow-hidden rounded-[14px] border border-[#e9ebf1] bg-white xl:col-span-2">
              <div className="flex items-center justify-between gap-4 border-b border-[#e9ebf1] px-5 py-[16.5px]">
                <div>
                  <h2 className="text-[16px] font-bold leading-5 text-[#161821]">Recent task activity</h2>
                  <p className="mt-1 text-[13px] leading-4 text-[#707a8c]">Latest executions across your workspace</p>
                </div>
                <Link href="/client/task-history" className="flex shrink-0 items-center gap-1 text-[13px] font-medium text-[#6059f9] hover:underline">
                  View all <ArrowUpRight size={14} />
                </Link>
              </div>
              <div className="overflow-x-auto pb-[5px] [&::-webkit-scrollbar]:h-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#e9ebf1]">
                <table className="w-[881px] table-fixed text-left">
                  <colgroup>
                    <col style={{ width: 311 }} />
                    <col style={{ width: 95 }} />
                    <col style={{ width: 120 }} />
                    <col style={{ width: 79 }} />
                    <col style={{ width: 188 }} />
                    <col style={{ width: 88 }} />
                  </colgroup>
                  <thead className="border-b border-[#e9ebf1] bg-[#f8f9fc] text-[11px] font-semibold uppercase tracking-wide text-[#707a8c]">
                    <tr className="h-[41px]">
                      <th className="h-[41px] pl-[16px] pr-[12px] align-middle font-semibold"><span className="relative top-px">Task</span></th>
                      <th className="h-[41px] pl-[17px] pr-[18px] align-middle font-semibold"><span className="relative top-px">Agent</span></th>
                      <th className="h-[41px] pl-[16px] pr-[18px] align-middle font-semibold"><span className="relative top-px">Environment</span></th>
                      <th className="h-[41px] pl-[16px] pr-[18px] align-middle font-semibold"><span className="relative top-px">Tokens</span></th>
                      <th className="h-[41px] px-[18px] align-middle font-semibold"><span className="relative top-px">Status</span></th>
                      <th className="h-[41px] pl-[17px] pr-5 align-middle font-semibold"><span className="relative top-px">Started</span></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e9ebf1]">
                    {tasks.map((task) => {
                      const theme = statusTheme[task.status];
                      return (
                        <tr key={task.id}>
                          <td className="h-[88px] py-3 pl-[16px] pr-[12px] align-middle">
                            <Link href="/client/task-history" className="text-[12px] font-semibold leading-[18px] tracking-[-0.015em] text-[#6059f9] hover:underline">{task.id}</Link>
                            <p className="relative -top-[3px] mt-1 max-w-[277px] truncate text-[11px] leading-[18px] text-[#707a8c]">{task.description}</p>
                          </td>
                          <td className="h-[88px] py-3 pl-[17px] pr-[18px] align-middle text-[11px] font-medium leading-[21px] text-[#2b3340]"><span className="relative top-px tracking-[-0.02em]">{task.agent}</span></td>
                          <td className="h-[88px] whitespace-nowrap py-3 pl-[16px] pr-[18px] align-middle text-[11px] text-[#707a8c]"><span className="relative top-px">{task.environment}</span></td>
                          <td className="h-[88px] whitespace-nowrap py-3 pl-[18px] pr-[18px] align-middle text-[11px] font-semibold text-[#161821]"><span className="relative top-px">{task.tokens}</span></td>
                          <td className="h-[88px] px-[18px] py-3 align-middle">
                            <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-1 text-[11px] font-medium ${theme.pill}`}>
                              <span className={`h-1.5 w-1.5 rounded-full ${theme.dot}`} /> <span className="relative top-px">{task.status}</span>
                            </span>
                          </td>
                          <td className="h-[88px] py-3 pl-[17px] pr-5 align-middle text-[10.5px] leading-[21px] text-[#707a8c]"><span className="relative top-[2px]">{task.started}</span></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            <div className="space-y-[17px]">
              <section className="overflow-hidden rounded-[14px] border border-[#e9ebf1] bg-white">
                <div className="border-b border-[#e9ebf1] px-5 py-4">
                  <h2 className="text-[16px] font-bold leading-5 text-[#161821]">Quick actions</h2>
                </div>
                <div className="grid grid-cols-2 gap-2 p-5">
                  <Link href="/client/new-task" className="flex h-10 items-center gap-2 rounded-[10px] border border-[#e1e4ec] bg-white px-3 text-[12px] font-medium text-[#2b3340] transition hover:border-[#c9c3ff] hover:bg-[#faf9ff]">
                    <Plus size={14} className="shrink-0 text-[#6059f9]" /> Start new task
                  </Link>
                  <Link href="/client/connections" className="flex h-10 items-center gap-2 rounded-[10px] border border-[#e1e4ec] bg-white px-3 text-[12px] font-medium text-[#2b3340] transition hover:border-[#c9c3ff] hover:bg-[#faf9ff]">
                    <Plug size={14} className="shrink-0 text-[#6059f9]" /> Connect system
                  </Link>
                  <button type="button" className="flex h-10 items-center gap-2 rounded-[10px] border border-[#e1e4ec] bg-white px-3 text-left text-[12px] font-medium text-[#2b3340] transition hover:border-[#c9c3ff] hover:bg-[#faf9ff]">
                    <Upload size={14} className="shrink-0 text-[#6059f9]" /> Upload files
                  </button>
                  <button type="button" className="flex h-10 items-center gap-2 rounded-[10px] border border-[#e1e4ec] bg-white px-3 text-left text-[12px] font-medium text-[#2b3340] transition hover:border-[#c9c3ff] hover:bg-[#faf9ff]">
                    <Coins size={14} className="shrink-0 text-[#6059f9]" /> Buy credits
                  </button>
                </div>
              </section>

              <section className="overflow-hidden rounded-[14px] border border-[#e9ebf1] bg-white">
                <div className="border-b border-[#e9ebf1] px-5 py-[16.5px]">
                  <h2 className="text-[16px] font-bold leading-5 text-[#161821]">Current server plan</h2>
                  <p className="mt-1 text-[13px] leading-4 text-[#707a8c]">Private high-security environment</p>
                </div>
                <div className="p-5">
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#f0effe] text-[#6059f9]">
                      <Server size={18} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-[#161821]">Private Server — Professional</p>
                      <p className="mt-1 text-[11px] text-[#707a8c]">us-east-1 · SRV-1042-P1</p>
                    </div>
                  </div>
                  <div className="mt-[9.5px] divide-y divide-[#e9ebf1] border-t border-[#e9ebf1]">
                    <div className="flex items-center justify-between gap-3 py-0.5 text-[12px]">
                      <span className="text-[#707a8c]">Monthly fee</span>
                      <span className="font-semibold text-[#161821]">$249</span>
                    </div>
                    <div className="flex items-center justify-between gap-3 py-0.5 text-[12px]">
                      <span className="text-[#707a8c]">Utilisation</span>
                      <span className="font-semibold text-[#161821]">62% CPU · 48% memory</span>
                    </div>
                    <div className="flex items-center justify-between gap-3 py-0.5 text-[12px]">
                      <span className="text-[#707a8c]">Status</span>
                      <span className="flex items-center gap-1.5 rounded-full border border-[#c5ebdf] bg-[#e9f7f2] px-2.5 py-1 text-[11px] font-medium text-[#008a60]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#00a26c]" /> Active
                      </span>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </div>

          <div className="mt-[17px] grid grid-cols-1 gap-4 xl:grid-cols-3">
            <section className="overflow-hidden rounded-[14px] border border-[#e9ebf1] bg-white xl:col-span-2">
              <div className="border-b border-[#e9ebf1] px-5 py-[16.5px]">
                <h2 className="text-[16px] font-bold leading-5 text-[#161821]">Token consumption</h2>
                <p className="mt-1 text-[13px] leading-4 text-[#707a8c]">Monthly BAI credit consumption</p>
              </div>
              <div className="px-5 pb-5 pt-[13px]">
                <svg viewBox="0 0 720 191" className="h-auto w-full" role="img" aria-label="Monthly token consumption from July to December">
                  <defs>
                    <linearGradient id="tokenAreaGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6059f9" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="#6059f9" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>
                  {[
                    ["100k", 12],
                    ["75k", 48.15],
                    ["50k", 84.29],
                    ["25k", 120.44],
                    ["0", 156.59],
                  ].map(([label, y]) => (
                    <g key={label}>
                      <line x1="37" y1={y} x2="714" y2={y} stroke="#e7e9f1" strokeWidth="1" strokeDasharray="3 5" />
                      <text x="30" y={Number(y) + (label === "100k" ? 6 : 4)} textAnchor="end" fontSize="9.5" fill="#707a8c">{label}</text>
                    </g>
                  ))}
                  <path
                    d="M 38 95.55 C 52.99 91.93, 67.98 87.87, 82.97 84.68 C 97.96 81.49, 112.95 78.35, 127.94 76.39 C 142.93 74.44, 157.92 73.09, 172.91 72.96 C 187.9 72.82, 202.89 74.41, 217.88 75.6 C 232.87 76.79, 247.86 78.92, 262.85 80.1 C 277.84 81.27, 292.83 83.3, 307.82 82.65 C 322.81 82.01, 337.8 79.61, 352.79 76.22 C 367.78 72.82, 382.76 66.67, 397.75 62.29 C 412.74 57.91, 427.73 53.38, 442.72 49.94 C 457.71 46.51, 472.7 44.14, 487.69 41.66 C 502.68 39.17, 517.67 36.59, 532.66 35.05 C 547.65 33.5, 562.64 32.05, 577.63 32.4 C 592.62 32.75, 607.61 34.34, 622.6 37.16 C 637.59 39.98, 652.58 44.72, 667.57 49.33 C 682.56 53.93, 697.55 59.64, 712.54 64.8 L 712.54 156.59 L 38 156.59 Z"
                    fill="url(#tokenAreaGradient)"
                  />
                  <path
                    d="M 38 95.55 C 52.99 91.93, 67.98 87.87, 82.97 84.68 C 97.96 81.49, 112.95 78.35, 127.94 76.39 C 142.93 74.44, 157.92 73.09, 172.91 72.96 C 187.9 72.82, 202.89 74.41, 217.88 75.6 C 232.87 76.79, 247.86 78.92, 262.85 80.1 C 277.84 81.27, 292.83 83.3, 307.82 82.65 C 322.81 82.01, 337.8 79.61, 352.79 76.22 C 367.78 72.82, 382.76 66.67, 397.75 62.29 C 412.74 57.91, 427.73 53.38, 442.72 49.94 C 457.71 46.51, 472.7 44.14, 487.69 41.66 C 502.68 39.17, 517.67 36.59, 532.66 35.05 C 547.65 33.5, 562.64 32.05, 577.63 32.4 C 592.62 32.75, 607.61 34.34, 622.6 37.16 C 637.59 39.98, 652.58 44.72, 667.57 49.33 C 682.56 53.93, 697.55 59.64, 712.54 64.8"
                    fill="none" stroke="#6059f9" strokeWidth="2.2" strokeLinecap="round"
                  />
                  {[
                    ["Jul", 33],
                    ["Aug", 172],
                    ["Sep", 307],
                    ["Oct", 444.5],
                    ["Nov", 579],
                    ["Dec", 711],
                  ].map(([month, x]) => (
                    <text key={month} x={x} y="171" textAnchor="middle" fontSize="9.5" fill="#707a8c">{month}</text>
                  ))}
                </svg>
              </div>
            </section>

            <section className="overflow-hidden rounded-[14px] border border-[#e9ebf1] bg-white">
              <div className="border-b border-[#e9ebf1] px-5 py-[16.5px]">
                <h2 className="text-[16px] font-bold leading-5 text-[#161821]">Notifications</h2>
                <p className="mt-1 text-[13px] leading-4 text-[#707a8c]">9 unread</p>
              </div>
              <div className="space-y-2.5 px-5 pb-[19px] pt-5">
                {notifications.map((item) => (
                  <div key={item.title} className="flex gap-2.5">
                    <span className={`mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full ${item.tone}`} />
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-semibold leading-[17px] text-[#161821]">{item.title}</p>
                      <p className="text-[10.5px] leading-[18px] text-[#707a8c]">{item.body}</p>
                      <p className="mt-1 text-[9.5px] font-medium uppercase leading-[14px] tracking-wide text-[#8a93a3]">{item.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
