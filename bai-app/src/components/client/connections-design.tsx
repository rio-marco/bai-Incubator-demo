"use client";

import { useMemo, useState } from "react";
import { Check, Lock, Plug, Plus, Search, Upload } from "lucide-react";

const categories = [
  "All", "Accounting & Finance", "CRM", "Productivity", "Cloud Storage",
  "Databases", "Cloud Infrastructure", "Communication",
  "Project Management", "E-commerce", "Custom Business Systems",
];

const connectors = [
  { id: "cat-qb", initials: "QB", bg: "#16a34a", name: "QuickBooks", category: "Accounting & Finance", badge: "BUILT-IN", auth: "OAuth 2.0", operations: "read invoices, read customers, write journal entries", linked: true },
  { id: "cat-xero", initials: "X", bg: "#0ea5e9", name: "Xero", category: "Accounting & Finance", badge: "BUILT-IN", auth: "OAuth 2.0", operations: "read invoices, read contacts" },
  { id: "cat-zoho", initials: "ZB", bg: "#dc4c4c", name: "Zoho Books", category: "Accounting & Finance", badge: "CONFIGURED", auth: "OAuth 2.0", operations: "read invoices, write estimates" },
  { id: "cat-hubspot", initials: "HS", bg: "#f97316", name: "HubSpot", category: "CRM", badge: "BUILT-IN", auth: "OAuth 2.0", operations: "read deals, write notes, read contacts", linked: true },
  { id: "cat-sf", initials: "SF", bg: "#0284c7", name: "Salesforce", category: "CRM", badge: "BUILT-IN", auth: "OAuth 2.0", operations: "read accounts, write tasks" },
  { id: "cat-gws", initials: "G", bg: "#3b82f6", name: "Google Workspace", category: "Productivity", badge: "BUILT-IN", auth: "OAuth 2.0", operations: "read drive, write docs, read calendar" },
  { id: "cat-m365", initials: "M", bg: "#2563eb", name: "Microsoft 365", category: "Productivity", badge: "BUILT-IN", auth: "OAuth 2.0", operations: "read mail, read files" },
  { id: "cat-gdrive", initials: "GD", bg: "#22c55e", name: "Google Drive", category: "Cloud Storage", badge: "BUILT-IN", auth: "OAuth 2.0", operations: "list files, download, upload", linked: true },
  { id: "cat-dropbox", initials: "DB", bg: "#2563eb", name: "Dropbox", category: "Cloud Storage", badge: "BUILT-IN", auth: "OAuth 2.0", operations: "list files, download" },
  { id: "cat-onedrive", initials: "OD", bg: "#0369a1", name: "OneDrive", category: "Cloud Storage", badge: "CONFIGURED", auth: "OAuth 2.0", operations: "list files, download" },
  { id: "cat-pg", initials: "PG", bg: "#334155", name: "PostgreSQL", category: "Databases", badge: "BUILT-IN", auth: "Connection string, SSL", operations: "query (read-only), schema inspect" },
  { id: "cat-mysql", initials: "MY", bg: "#0f766e", name: "MySQL", category: "Databases", badge: "BUILT-IN", auth: "Connection string", operations: "query (read-only)" },
  { id: "cat-aws", initials: "AWS", bg: "#da9620", name: "AWS", category: "Cloud Infrastructure", badge: "BUILT-IN", auth: "IAM role, Access key", operations: "read S3, read CloudWatch" },
  { id: "cat-slack", initials: "SL", bg: "#7c3aed", name: "Slack", category: "Communication", badge: "BUILT-IN", auth: "OAuth 2.0", operations: "post message, read channels" },
  { id: "cat-teams", initials: "TM", bg: "#4f46e5", name: "Microsoft Teams", category: "Communication", badge: "CONFIGURED", auth: "OAuth 2.0", operations: "post message" },
  { id: "cat-jira", initials: "JR", bg: "#1d4ed8", name: "Jira", category: "Project Management", badge: "BUILT-IN", auth: "OAuth 2.0, API token", operations: "read issues, create issue" },
  { id: "cat-shopify", initials: "SH", bg: "#65a30a", name: "Shopify", category: "E-commerce", badge: "BUILT-IN", auth: "OAuth 2.0", operations: "read orders, read inventory" },
  { id: "cat-erp", initials: "ME", bg: "#475569", name: "Morgan Internal ERP", category: "Custom Business Systems", badge: "CUSTOM", auth: "Bearer token, Custom headers", operations: "read invoices, write reconciliation" },
];

const initialConnections = [
  { id: "conn-qb", name: "QuickBooks", category: "Accounting & Finance", records: "4,820", lastSync: "14 minutes ago" },
  { id: "conn-hubspot", name: "HubSpot", category: "CRM & Sales", records: "2,310", lastSync: "28 minutes ago" },
  { id: "conn-gdrive", name: "Drive", category: "Documents & Storage", records: "1,190", lastSync: "2 hours ago" },
];

const initialZones = [
  { id: "qb-inv", system: "QuickBooks", name: "Invoices & ledgers", tier: "General Data", allowed: true },
  { id: "qb-pay", system: "QuickBooks", name: "Payroll & employee records", tier: "Restricted Data", allowed: false },
  { id: "hs-deals", system: "HubSpot", name: "Deals & contacts", tier: "General Data", allowed: true },
  { id: "hs-legal", system: "HubSpot", name: "Contracts & legal notes", tier: "Restricted Data", allowed: false },
  { id: "gd-shared", system: "Google Drive", name: "Shared workspace documents", tier: "General Data", allowed: true },
  { id: "gd-board", system: "Google Drive", name: "Board & finance folder", tier: "Confidential Data", allowed: false },
];

const files = [
  { name: "Q4_Unpaid_Invoices_Export.csv", size: "1.2 MB", date: "Dec 10, 2026" },
  { name: "Vendor_MSA_Bundle_2026.zip", size: "14.8 MB", date: "Dec 7, 2026" },
];

const endpoints = [
  { name: "Morgan Internal ERP", kind: "API", endpoint: "https://erp.morgantech.io/api/v2", status: "Active" },
  { name: "Warehouse Metrics API", kind: "API", endpoint: "https://metrics.morgantech.io/graphql", status: "Active" },
  { name: "NeuralWorks MCP Gateway", kind: "MCP", endpoint: "mcp://gateway.neuralworks.ai/v1", status: "Connected" },
  { name: "Finance Tool Server", kind: "MCP", endpoint: "mcp://mcp.morgantech.io/finance", status: "Connected" },
];

function Status({ children }: { children: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d9f0e4] bg-[#effaf4] px-2.5 py-1 text-[11px] font-medium text-[#168653]">
      <span className="h-1.5 w-1.5 rounded-full bg-[#20a56b]" />
      {children}
    </span>
  );
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? "bg-[#645cff]" : "bg-[#d5d9e2]"}`}
    >
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${checked ? "left-[22px]" : "left-0.5"}`} />
    </button>
  );
}

export default function ConnectionsDesign() {
  const [activeTab, setActiveTab] = useState("standard");
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [connections, setConnections] = useState(initialConnections);
  const [zones, setZones] = useState(initialZones);
  const [connectedCatalog, setConnectedCatalog] = useState<string[]>([]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return connectors.filter((item) => {
      if (activeCategory !== "All" && item.category !== activeCategory) return false;
      return !q || `${item.name} ${item.category} ${item.operations}`.toLowerCase().includes(q);
    });
  }, [activeCategory, search]);


  const toggleConnector = (item: typeof connectors[number]) => {
    if (item.linked) {
      const linkedId = item.id === "cat-qb" ? "conn-qb" : item.id === "cat-hubspot" ? "conn-hubspot" : "conn-gdrive";
      setConnections((current) => current.some((row) => row.id === linkedId)
        ? current.filter((row) => row.id !== linkedId)
        : [...current, {
          id: linkedId, name: item.name, category: item.category,
          records: "0", lastSync: "Just connected",
        }]);
    } else {
      setConnectedCatalog((current) => current.includes(item.id)
        ? current.filter((id) => id !== item.id)
        : [...current, item.id]);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#717a8e]">DATA & ACCESS</p>
        <h1 className="mt-1 text-[27px] font-semibold leading-tight tracking-[-0.025em] text-[#161822]">Connect your business systems.</h1>
        <p className="mt-1 max-w-2xl text-[13.5px] text-[#717a8e]">
          Securely connect the tools your business already uses, or upload files if you prefer not to provide direct system access.
        </p>
      </div>

      <section className="rounded-xl border border-[#e9ebf1] bg-white p-5">
        <h2 className="text-[14.5px] font-semibold text-[#161822]">Connected systems</h2>
        <p className="mt-0.5 text-[12px] text-[#717a8e]">Access is scoped and revocable at any time ({connections.length} active)</p>
        <div className="mt-4 space-y-2.5">
          {connections.length === 0 ? (
            <div className="rounded-[10px] border border-dashed border-[#e0e3eb] p-4 text-center text-[13px] text-[#717a8e]">All connections revoked. Reconnect a system from the catalog below.</div>
          ) : connections.map((row) => (
            <div key={row.id} className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[#e9ebf1] px-4 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f1f2f9] text-[11px] font-semibold text-[#4e5668]">{row.name.slice(0, 2).toUpperCase()}</span>
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-[#161822]">{row.name}</p>
                  <p className="truncate text-[11.5px] text-[#717a8e]">{row.category} · {row.records} records synced · {row.lastSync}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Status>Connected</Status>
                <button type="button" onClick={() => setConnections((current) => current.filter((item) => item.id !== row.id))} className="text-[12px] font-medium text-[#4e5668] hover:text-[#dc4c4c]">Revoke</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-[#e9ebf1] bg-white p-5">
        <h2 className="text-[14.5px] font-semibold text-[#161822]">Data segregation</h2>
        <p className="mt-0.5 text-[12px] text-[#717a8e]">Partition each connected system so AI agents only reach the zones you allow</p>
        <div className="mt-4 space-y-4">
          {["QuickBooks", "HubSpot", "Google Drive"].map((system) => {
            const group = zones.filter((zone) => zone.system === system);
            return (
              <div key={system}>
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-[12.5px] font-semibold text-[#161822]">{system}</p>
                  <span className="text-[10.5px] font-medium uppercase tracking-[0.05em] text-[#717a8e]">{group.filter((zone) => !zone.allowed).length} FIREWALLED</span>
                </div>
                <div className="space-y-2">
                  {group.map((zone) => (
                    <div key={zone.id} className="flex items-center justify-between gap-3 rounded-[10px] border border-[#e9ebf1] px-4 py-2.5">
                      <div>
                        <p className="text-[12.5px] font-medium text-[#161822]">{zone.name}</p>
                        <p className="text-[11px] text-[#717a8e]">{zone.tier}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`text-[11.5px] font-medium ${zone.allowed ? "text-[#16a26a]" : "text-[#dc4c4c]"}`}>{zone.allowed ? "Agent access" : "Firewalled"}</span>
                        <Toggle checked={zone.allowed} label={`Toggle access for ${zone.name}`} onChange={() => setZones((current) => current.map((item) => item.id === zone.id ? { ...item, allowed: !item.allowed } : item))} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-[#e9ebf1] bg-[#f8f9fc] px-3.5 py-2.5 text-[11.5px] text-[#717a8e]">
          <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#645cff]" />
          <p>Firewalled zones are enforced at the connector, not in the prompt — an agent cannot read, write or infer from them even with full credentials. Changes persist in this workspace immediately.</p>
        </div>
      </section>

      <div className="inline-flex flex-wrap items-center gap-1 rounded-[10px] border border-[#e9ebf1] bg-[#f1f2f9] p-1">
        {[
          { id: "standard", label: "Standard connectors" },
          { id: "custom", label: "Custom MCP / API (4)" },
          { id: "upload", label: "Upload files (2)" },
        ].map((tab) => (
          <button key={tab.id} type="button" onClick={() => setActiveTab(tab.id)} className={`rounded-[7px] px-3.5 py-1.5 text-[12.5px] font-medium transition-colors ${activeTab === tab.id ? "bg-white text-[#161822] shadow-sm" : "text-[#717a8e] hover:text-[#161822]"}`}>
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "standard" && (
        <>
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => (
                <button key={cat} type="button" onClick={() => setActiveCategory(cat)} className={`rounded-full border px-3 py-1 text-[12px] font-medium transition-colors ${activeCategory === cat ? "border-[#cfcaff] bg-[#f1f0ff] text-[#645cff]" : "border-[#e9ebf1] bg-white text-[#4e5668] hover:bg-[#f8f9fc]"}`}>{cat}</button>
              ))}
            </div>
            <div className="relative w-full shrink-0 md:w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#717a8e]" />
              <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search connectors..." aria-label="Search connectors" className="h-9 w-full rounded-lg border border-[#e9ebf1] bg-white pl-8 pr-3 text-[12.5px] focus:border-[#645cff] focus:outline-none" />
            </div>
          </div>
          {filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#e0e3eb] bg-white p-10 text-center">
              <p className="text-[13.5px] font-semibold text-[#161822]">No connectors match</p>
              <button type="button" onClick={() => { setSearch(""); setActiveCategory("All"); }} className="mt-3 rounded-lg border border-[#e9ebf1] px-3.5 py-1.5 text-[12px] font-medium text-[#161822]">Reset filters</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filtered.map((item) => {
                const connected = item.linked
                  ? connections.some((row) => row.id === (item.id === "cat-qb" ? "conn-qb" : item.id === "cat-hubspot" ? "conn-hubspot" : "conn-gdrive"))
                  : connectedCatalog.includes(item.id);
                return (
                  <div key={item.id} className="flex flex-col justify-between rounded-xl border border-[#e9ebf1] bg-white p-4">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg text-[10.5px] font-bold text-white" style={{ backgroundColor: item.bg }}>{item.initials}</span>
                        <span className="rounded bg-[#f1f2f9] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.04em] text-[#717a8e]">{item.badge}</span>
                      </div>
                      <h3 className="mt-3 text-[13.5px] font-semibold text-[#161822]">{item.name}</h3>
                      <p className="text-[11.5px] text-[#717a8e]">{item.category}</p>
                      <p className="mt-2.5 text-[11.5px] text-[#717a8e]"><span className="font-medium text-[#4e5668]">Auth:</span> {item.auth}</p>
                      <p className="mt-1 text-[11.5px] leading-snug text-[#717a8e]"><span className="font-medium text-[#4e5668]">Operations:</span> {item.operations}</p>
                    </div>
                    <div className="mt-4">
                      {connected ? (
                        <button type="button" onClick={() => toggleConnector(item)} className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#16a26a]"><Check className="h-3.5 w-3.5" /> Connected</button>
                      ) : (
                        <button type="button" onClick={() => toggleConnector(item)} className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#645cff] px-3 py-2 text-[12.5px] font-medium text-white hover:bg-[#534be6]"><Plug className="h-3.5 w-3.5" /> Connect</button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {activeTab === "custom" && (
        <section className="rounded-xl border border-[#e9ebf1] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-[14.5px] font-semibold text-[#161822]">Custom MCP / API endpoints</h3>
              <p className="mt-0.5 text-[12px] text-[#717a8e]">Register private HTTP APIs or Model Context Protocol tool servers.</p>
            </div>
            <button type="button" className="inline-flex items-center gap-1.5 rounded-lg bg-[#645cff] px-3.5 py-2 text-[12.5px] font-medium text-white"><Plus className="h-3.5 w-3.5" /> Add connection</button>
          </div>
          <div className="mt-4 divide-y divide-[#f0f2f7] rounded-[10px] border border-[#e9ebf1]">
            {endpoints.map((item) => (
              <div key={item.name} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-[13px] font-semibold text-[#161822]">{item.name}<span className="rounded bg-[#f1f2f9] px-1.5 py-0.5 text-[10px] font-semibold text-[#717a8e]">{item.kind}</span></p>
                  <p className="truncate font-mono text-[11.5px] text-[#717a8e]">{item.endpoint}</p>
                </div>
                <Status>{item.status}</Status>
              </div>
            ))}
          </div>
        </section>
      )}

      {activeTab === "upload" && (
        <section className="rounded-xl border border-[#e9ebf1] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-[14.5px] font-semibold text-[#161822]">Uploaded workspace files</h3>
              <p className="mt-0.5 text-[12px] text-[#717a8e]">Provide CSV, PDF, or ZIP bundles directly for one-time or recurring tasks.</p>
            </div>
            <button type="button" className="inline-flex items-center gap-1.5 rounded-lg bg-[#645cff] px-3.5 py-2 text-[12.5px] font-medium text-white"><Upload className="h-3.5 w-3.5" /> Upload files</button>
          </div>
          <div className="mt-4 divide-y divide-[#f0f2f7] rounded-[10px] border border-[#e9ebf1]">
            {files.map((file) => (
              <div key={file.name} className="flex items-center justify-between gap-3 px-4 py-3">
                <div>
                  <p className="text-[13px] font-medium text-[#161822]">{file.name}</p>
                  <p className="text-[11.5px] text-[#717a8e]">{file.size} · Uploaded {file.date}</p>
                </div>
                <Status>Approved</Status>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
