"use client";

import { useState } from "react";
import { Link2, Blocks, Server, ShieldCheck, Plus, Pencil, Trash2 } from "lucide-react";

const apis = [
  { name: "Morgan Internal ERP", endpoint: "https://erp.morgantech.io/api/v2", auth: "Bearer token", scopes: "read invoices, write reconciliation", agent: "Claude Business Assistant", status: "Active" },
  { name: "Warehouse Metrics API", endpoint: "https://metrics.morgantech.io/graphql", auth: "API key", scopes: "read inventory", agent: "Qwen Business Agent", status: "Active" },
];

const servers = [
  { name: "NeuralWorks MCP Gateway", endpoint: "mcp://gateway.neuralworks.ai/v1", tools: 6, agent: "NeuralWorks Forecast Agent", sync: "Dec 10, 2026" },
  { name: "Finance Tool Server", endpoint: "mcp://mcp.morgantech.io/finance", tools: 4, agent: "Claude Business Assistant", sync: "Dec 9, 2026" },
];

const systems = [
  { name: "QuickBooks", category: "Accounting & Finance", sync: "14 minutes ago" },
  { name: "HubSpot", category: "CRM & Sales", sync: "28 minutes ago" },
  { name: "Google Drive", category: "Documents & Storage", sync: "2 hours ago" },
];

function Status({ children }: { children: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ecfdf5] px-2.5 py-1 text-[11px] font-medium text-[#16865b]">
      <span className="h-1.5 w-1.5 rounded-full bg-[#16a26a]" />
      {children}
    </span>
  );
}

function Kpi({ label, value, sub, color, icon: Icon, bg }: {
  label: string; value: string; sub: string; color: string;
  icon: typeof Link2; bg: string;
}) {
  return (
    <div className="rounded-[12px] border border-[#e9ebf1] bg-white p-5">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#717a8e]">{label}</p>
        <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${bg}`} style={{ color }}>
          <Icon className="h-3.5 w-3.5" />
        </span>
      </div>
      <p className="mt-2.5 text-[24px] font-semibold leading-tight tracking-[-0.02em] text-[#161822]">{value}</p>
      <p className="mt-1 text-[12px] text-[#717a8e]">{sub}</p>
      <div className="mt-3.5 h-[3px] w-full overflow-hidden rounded-full bg-[#f0f2f7]">
        <div className="h-full rounded-full" style={{ width: "65%", backgroundColor: color }} />
      </div>
    </div>
  );
}

export default function IntegrationsDesign() {
  const [tab, setTab] = useState("apis");
  const tabs = [
    { id: "apis", label: "Custom APIs (2)" },
    { id: "mcp", label: "MCP servers (2)" },
    { id: "systems", label: "Connected systems (3)" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#717a8e]">INTEGRATIONS</p>
          <h1 className="mt-1 text-[27px] font-semibold leading-tight tracking-[-0.025em] text-[#161822]">Custom APIs & MCP Connections</h1>
          <p className="mt-1 max-w-2xl text-[13.5px] text-[#717a8e]">
            Control what your subscribed agents can reach: custom endpoints, Model Context Protocol servers and connected business systems.
          </p>
        </div>
        <button type="button" className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#645cff] px-3.5 py-2 text-[12.5px] font-medium text-white">
          <Plus className="h-3.5 w-3.5" /> Add connection
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="CONNECTED SYSTEMS" value="3" sub="OAuth & database links" color="#16a26a" icon={Link2} bg="bg-[#ecfdf5]" />
        <Kpi label="CUSTOM APIS" value="2" sub="scoped per agent" color="#645cff" icon={Blocks} bg="bg-[#f1f0ff]" />
        <Kpi label="MCP SERVERS" value="2" sub="10 tools configured" color="#645cff" icon={Server} bg="bg-[#f1f0ff]" />
        <Kpi label="ACCESS REVIEWS" value="All current" sub="last review 4 Nov 2026" color="#16a26a" icon={ShieldCheck} bg="bg-[#ecfdf5]" />
      </div>

      <div className="inline-flex flex-wrap items-center gap-1 rounded-[10px] border border-[#e9ebf1] bg-[#f1f2f9] p-1">
        {tabs.map((item) => (
          <button key={item.id} type="button" onClick={() => setTab(item.id)}
            className={`rounded-[7px] px-3.5 py-1.5 text-[12.5px] font-medium transition-colors ${tab === item.id ? "bg-white text-[#161822] shadow-sm" : "text-[#717a8e] hover:text-[#161822]"}`}>
            {item.label}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-[12px] border border-[#e9ebf1] bg-white">
        {tab === "apis" && (
          <>
            <div className="border-b border-[#e9ebf1] px-5 py-4">
              <h2 className="text-[14px] font-semibold text-[#161822]">Custom API connections</h2>
              <p className="mt-1 text-[12px] text-[#717a8e]">Manage custom endpoints and agent access scopes.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-[#f8f9fc] text-[10px] font-semibold uppercase tracking-wide text-[#81899a]">
                  <tr>{["Connection", "Auth", "Scopes", "Agent", "Status", ""].map((x, i) => <th key={i} className="px-5 py-3">{x}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-[#edf0f4]">
                  {apis.map((api) => (
                    <tr key={api.name} className="text-[12px] text-[#555f70]">
                      <td className="px-5 py-4"><p className="font-semibold text-[#202433]">{api.name}</p><p className="mt-1 text-[11px] text-[#8991a1]">{api.endpoint}</p></td>
                      <td className="px-5 py-4">{api.auth}</td>
                      <td className="px-5 py-4">{api.scopes}</td>
                      <td className="px-5 py-4">{api.agent}</td>
                      <td className="px-5 py-4"><Status>{api.status}</Status></td>
                      <td className="px-5 py-4"><div className="flex gap-2 text-[#8991a1]"><button aria-label="Edit"><Pencil size={14}/></button><button aria-label="Delete"><Trash2 size={14}/></button></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === "mcp" && (
          <>
            <div className="border-b border-[#e9ebf1] px-5 py-4">
              <h2 className="text-[14px] font-semibold text-[#161822]">MCP server connections</h2>
              <p className="mt-1 text-[12px] text-[#717a8e]">Model Context Protocol servers assigned to your agents.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left">
                <thead className="bg-[#f8f9fc] text-[10px] font-semibold uppercase tracking-wide text-[#81899a]">
                  <tr>{["Server", "Tools", "Assigned agent", "Last sync", "Status", ""].map((x, i) => <th key={i} className="px-5 py-3">{x}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-[#edf0f4]">
                  {servers.map((server) => (
                    <tr key={server.name} className="text-[12px] text-[#555f70]">
                      <td className="px-5 py-4"><p className="font-semibold text-[#202433]">{server.name}</p><p className="mt-1 text-[11px] text-[#8991a1]">{server.endpoint}</p></td>
                      <td className="px-5 py-4">{server.tools} tools</td>
                      <td className="px-5 py-4">{server.agent}</td>
                      <td className="px-5 py-4">{server.sync}</td>
                      <td className="px-5 py-4"><Status>Connected</Status></td>
                      <td className="px-5 py-4"><div className="flex gap-2 text-[#8991a1]"><button aria-label="Edit"><Pencil size={14}/></button><button aria-label="Delete"><Trash2 size={14}/></button></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === "systems" && (
          <div className="p-5">
            <h2 className="text-[14px] font-semibold text-[#161822]">Connected business systems</h2>
            <p className="mt-1 text-[12px] text-[#717a8e]">Active OAuth connections linked to your workspace</p>
            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
              {systems.map((system) => (
                <div key={system.name} className="rounded-[10px] border border-[#e9ebf1] p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-[13px] font-semibold text-[#202433]">{system.name}</h3>
                      <p className="mt-1 text-[11px] text-[#8991a1]">{system.category}</p>
                    </div>
                    <Status>Connected</Status>
                  </div>
                  <div className="mt-5 border-t border-[#edf0f4] pt-3">
                    <p className="text-[10px] text-[#8991a1]">LAST SYNC</p>
                    <p className="mt-1 text-[12px] text-[#555f70]">{system.sync}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="rounded-[12px] border border-[#e9ebf1] bg-white p-5">
        <div>
          <h2 className="text-[14px] font-semibold text-[#161822]">Access policies</h2>
          <p className="mt-1 text-[12px] text-[#717a8e]">How connections are secured across your workspace.</p>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="rounded-[10px] border border-[#e9ebf1] bg-[#fafbfe] p-4">
            <div className="flex items-center gap-2 text-[#645cff]"><ShieldCheck size={16}/><h3 className="text-[12px] font-semibold text-[#202433]">Least privilege</h3></div>
            <p className="mt-2 text-[11.5px] leading-[1.7] text-[#717a8e]">Agents only receive the scopes listed on the connection, never the full account.</p>
          </div>
          <div className="rounded-[10px] border border-[#e9ebf1] bg-[#fafbfe] p-4">
            <div className="flex items-center gap-2 text-[#645cff]"><Blocks size={16}/><h3 className="text-[12px] font-semibold text-[#202433]">Per-agent assignment</h3></div>
            <p className="mt-2 text-[11.5px] leading-[1.7] text-[#717a8e]">A connection must be explicitly assigned before an agent can call it.</p>
          </div>
          <div className="rounded-[10px] border border-[#e9ebf1] bg-[#fafbfe] p-4">
            <div className="flex items-center gap-2 text-[#645cff]"><ShieldCheck size={16}/><h3 className="text-[12px] font-semibold text-[#202433]">Revocation is immediate</h3></div>
            <p className="mt-2 text-[11.5px] leading-[1.7] text-[#717a8e]">Revoking a connection stops in-flight tool calls within seconds.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
