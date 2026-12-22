"use client";

import { useState } from "react";
import {
  Server, Shield, Database, KeyRound, Plus, Pencil, Trash2, X,
  Eye, EyeOff, CheckCircle2
} from "lucide-react";

type Tab = "mcp" | "apis" | "db";
type Connection = {
  id: string;
  name: string;
  endpoint: string;
  detail: string;
  lastSync: string;
  status: string;
};

const mcpServers: Connection[] = [
  { id: "mcp-nw", name: "NeuralWorks MCP Gateway", endpoint: "mcp://gateway.neuralworks.ai/v1", detail: "6 tools", lastSync: "Dec 10, 2026", status: "Connected" },
  { id: "mcp-fin", name: "Finance Tool Server", endpoint: "mcp://mcp.morgantech.io/finance", detail: "4 tools", lastSync: "Dec 9, 2026", status: "Connected" },
];

const apis: Connection[] = [
  { id: "api-erp", name: "Morgan Internal ERP", endpoint: "https://erp.morgantech.io/api/v2", detail: "Bearer token", lastSync: "Dec 10, 2026", status: "Active" },
  { id: "api-warehouse", name: "Warehouse Metrics API", endpoint: "https://metrics.morgantech.io/graphql", detail: "API key", lastSync: "Dec 10, 2026", status: "Active" },
];

const databases: Connection[] = [
  { id: "db-pg", name: "Analytics Warehouse (PostgreSQL)", endpoint: "postgres://ro.analytics.morgantech.io:5432/bai", detail: "Read-only", lastSync: "Dec 10, 2026", status: "Connected" },
  { id: "db-mysql", name: "Order Ledger Replica (MySQL)", endpoint: "mysql://ro.ledger.morgantech.io:3306/orders", detail: "Read-only", lastSync: "Dec 8, 2026", status: "Connected" },
];

const tabs: { id: Tab; label: string }[] = [
  { id: "mcp", label: "MCP servers (2)" },
  { id: "apis", label: "External APIs (2)" },
  { id: "db", label: "Databases (2)" },
];

function KpiCard({
  label, value, sub, color, icon: Icon, percent,
}: {
  label: string; value: string; sub: string; color: string;
  icon: typeof Server; percent: number;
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

export default function IntegrationSettingsDesign() {
  const [tab, setTab] = useState<Tab>("mcp");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Connection | null>(null);
  const [modalKind, setModalKind] = useState<"mcp" | "api">("mcp");
  const [showKey, setShowKey] = useState(false);

  const rows = tab === "mcp" ? mcpServers : tab === "apis" ? apis : databases;
  const title = tab === "mcp" ? "MCP servers" : tab === "apis" ? "External APIs" : "Databases";
  const description = tab === "mcp"
    ? "Tool servers configured locally for demo workflows"
    : tab === "apis"
      ? "Authenticated HTTP endpoints available to assigned agents"
      : "Read-only database credentials injected at runtime";

  function openModal(item?: Connection) {
    setEditing(item ?? null);
    setModalKind(tab === "apis" ? "api" : "mcp");
    setShowKey(false);
    setModalOpen(true);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#717a8e]">INTEGRATION SETTINGS</p>
          <h1 className="mt-1 text-[27px] font-semibold leading-tight tracking-[-0.025em] text-[#161822]">Connected Infrastructure</h1>
          <p className="mt-1 max-w-2xl text-[13.5px] text-[#717a8e]">
            Manage the MCP servers, external APIs and database credentials your agents may use during a task.
          </p>
        </div>
        <button onClick={() => openModal()} className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#645cff] px-3.5 py-2 text-[12.5px] font-medium text-white transition-colors hover:bg-[#534be6]">
          <Plus size={14} /> Add connection
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="MCP SERVERS" value="2" sub="10 tools configured" color="#16a26a" percent={50} icon={Server} />
        <KpiCard label="EXTERNAL APIS" value="2" sub="scoped per agent" color="#645cff" percent={50} icon={Shield} />
        <KpiCard label="DATABASE CREDENTIALS" value="2" sub="read-only by default" color="#645cff" percent={50} icon={Database} />
        <KpiCard label="ROTATION POLICY" value="90 days" sub="automatic reminder" color="#da9620" percent={45} icon={KeyRound} />
      </div>

      <div className="inline-flex flex-wrap items-center gap-1 rounded-[10px] border border-[#e9ebf1] bg-[#f1f2f9] p-1">
        {tabs.map((item) => (
          <button key={item.id} onClick={() => setTab(item.id)}
            className={`rounded-[7px] px-3.5 py-1.5 text-[12.5px] font-medium transition-colors ${tab === item.id ? "bg-white text-[#161822] shadow-sm" : "text-[#717a8e] hover:text-[#161822]"}`}>
            {item.label}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-[12px] border border-[#e9ebf1] bg-white">
        <div className="px-5 py-4">
          <h2 className="text-[14.5px] font-semibold text-[#161822]">{title}</h2>
          <p className="mt-0.5 text-[12px] text-[#717a8e]">{description}</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-y border-[#e9ebf1] bg-[#f8f9fc] text-[11px] font-semibold uppercase tracking-[0.05em] text-[#717a8e]">
                <th className="px-5 py-2.5">{tab === "mcp" ? "Server" : tab === "apis" ? "Endpoint" : "Database"}</th>
                <th className="px-4 py-2.5">{tab === "mcp" ? "Tools" : tab === "apis" ? "Auth" : "Access"}</th>
                <th className="px-4 py-2.5">Last sync</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-5 py-2.5 text-right" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0f2f7]">
              {rows.map((item) => (
                <tr key={item.id} className="hover:bg-[#fafbfe]">
                  <td className="px-5 py-3.5">
                    <p className="text-[13px] font-semibold text-[#161822]">{item.name}</p>
                    <p className="font-mono text-[11px] text-[#717a8e]">{item.endpoint}</p>
                  </td>
                  <td className="px-4 py-3.5 text-[12.5px] text-[#4e5668]">{item.detail}</td>
                  <td className="px-4 py-3.5 text-[12px] text-[#717a8e]">{item.lastSync}</td>
                  <td className="px-4 py-3.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ecfdf5] px-2.5 py-1 text-[11px] font-medium text-[#16845a]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#16a26a]" />{item.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-3">
                      {tab !== "db" && (
                        <button onClick={() => openModal(item)} className="inline-flex items-center gap-1 text-[12px] font-medium text-[#4e5668] hover:text-[#645cff]">
                          <Pencil size={14} /> Configure
                        </button>
                      )}
                      <button type="button" className="inline-flex items-center gap-1 text-[12px] font-medium text-[#717a8e] hover:text-[#dc4c4c]">
                        <Trash2 size={14} /> Remove
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#111827]/45 p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) setModalOpen(false); }}>
          <div className="my-auto w-full max-w-lg rounded-[14px] bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h2 className="text-[17px] font-semibold text-[#161822]">{editing ? `Edit ${modalKind === "mcp" ? "MCP server" : "Custom API"}` : "Add endpoint connection"}</h2>
                <p className="mt-1 text-[12px] text-[#717a8e]">Configuration is displayed in this design demo.</p>
              </div>
              <button onClick={() => setModalOpen(false)} className="rounded-lg p-1.5 text-[#717a8e] hover:bg-[#f1f2f9]" aria-label="Close"><X size={18} /></button>
            </div>

            {!editing && (
              <div className="mb-4 inline-flex rounded-lg bg-[#f1f2f9] p-1">
                <button onClick={() => setModalKind("mcp")} className={`rounded-md px-3 py-1.5 text-[12px] font-medium ${modalKind === "mcp" ? "bg-white text-[#161822] shadow-sm" : "text-[#717a8e]"}`}>MCP Server</button>
                <button onClick={() => setModalKind("api")} className={`rounded-md px-3 py-1.5 text-[12px] font-medium ${modalKind === "api" ? "bg-white text-[#161822] shadow-sm" : "text-[#717a8e]"}`}>Custom HTTP API</button>
              </div>
            )}

            <div className="space-y-3.5">
              <label className="block">
                <span className="mb-1 block text-[12px] font-medium text-[#4e5668]">Name</span>
                <input defaultValue={editing?.name ?? ""} placeholder={modalKind === "mcp" ? "e.g., Analytics MCP Server" : "e.g., Billing ERP API"} className="w-full rounded-lg border border-[#e9ebf1] px-3 py-2 text-[13px] outline-none focus:border-[#645cff]" />
              </label>
              <label className="block">
                <span className="mb-1 block text-[12px] font-medium text-[#4e5668]">Endpoint URL</span>
                <input defaultValue={editing?.endpoint ?? (modalKind === "mcp" ? "mcp://" : "https://")} className="w-full rounded-lg border border-[#e9ebf1] px-3 py-2 font-mono text-[12.5px] outline-none focus:border-[#645cff]" />
              </label>
              <div className="grid grid-cols-2 gap-3">
                {modalKind === "mcp" ? (
                  <label className="block">
                    <span className="mb-1 block text-[12px] font-medium text-[#4e5668]">Exposed tools count</span>
                    <input type="number" defaultValue="4" className="w-full rounded-lg border border-[#e9ebf1] px-3 py-2 text-[13px]" />
                  </label>
                ) : (
                  <label className="block">
                    <span className="mb-1 block text-[12px] font-medium text-[#4e5668]">Auth method</span>
                    <select className="w-full rounded-lg border border-[#e9ebf1] bg-white px-3 py-2 text-[13px]"><option>Bearer token</option><option>API key</option><option>OAuth 2.0</option></select>
                  </label>
                )}
                <label className="block">
                  <span className="mb-1 block text-[12px] font-medium text-[#4e5668]">Assigned agent</span>
                  <select className="w-full rounded-lg border border-[#e9ebf1] bg-white px-2 py-2 text-[12px]"><option>Claude Business Assistant</option><option>GPT Operations Agent</option><option>Qwen Business Agent</option></select>
                </label>
              </div>
              <label className="block">
                <span className="mb-1 block text-[12px] font-medium text-[#4e5668]">API key / Credential</span>
                <div className="flex items-center rounded-lg border border-[#e9ebf1] pr-2">
                  <input type={showKey ? "text" : "password"} defaultValue={editing ? "bai_demo_key_••••••••" : ""} placeholder="Enter credential" className="min-w-0 flex-1 rounded-lg px-3 py-2 text-[13px] outline-none" />
                  <button onClick={() => setShowKey(!showKey)} className="p-1 text-[#717a8e]" type="button" aria-label="Toggle credential visibility">{showKey ? <EyeOff size={15} /> : <Eye size={15} />}</button>
                </div>
              </label>
              <label className="block">
                <span className="mb-1 block text-[12px] font-medium text-[#4e5668]">Scopes / Permissions</span>
                <input defaultValue="read" className="w-full rounded-lg border border-[#e9ebf1] px-3 py-2 text-[13px]" />
              </label>
            </div>
            <div className="mt-5 flex justify-end gap-2 border-t border-[#e9ebf1] pt-4">
              <button onClick={() => setModalOpen(false)} className="rounded-lg border border-[#e9ebf1] px-3.5 py-2 text-[12.5px] font-medium text-[#4e5668] hover:bg-[#f8f9fc]">Cancel</button>
              <button onClick={() => setModalOpen(false)} className="rounded-lg bg-[#645cff] px-3.5 py-2 text-[12.5px] font-medium text-white hover:bg-[#534be6]">
                <span className="inline-flex items-center gap-1.5"><CheckCircle2 size={14} /> Save connection</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
