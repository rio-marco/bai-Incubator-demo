'use client';

import { useState } from "react";
import { Check, Copy, KeyRound, Plus, RefreshCw, Shield, ShieldCheck } from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext";
import { Button, Card, Field, Input, KpiCard, Modal, PageHeader, Select, StatusPill } from "../ui/Primitives";
const AVAILABLE_SCOPES = ["tasks:read", "tasks:write", "agents:read", "mcp:invoke", "payouts:read"];
function ApiKeysPage() {
  const { state, generateApiKey, revokeApiKey, pushToast } = useWorkspace();
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState("");
  const [env, setEnv] = useState("production");
  const [scopes, setScopes] = useState(["tasks:read", "tasks:write"]);
  const [revealedKey, setRevealedKey] = useState(null);
  const [copied, setCopied] = useState(false);
  const activeCount = state.apiKeys.filter((k) => k.status === "Active").length;
  const revokedCount = state.apiKeys.filter((k) => k.status === "Revoked").length;
  const totalRequests = state.apiKeys.reduce((s, k) => s + k.requests24h, 0);
  const toggleScope = (scope) => {
    setScopes(
      (prev) => prev.includes(scope) ? prev.filter((s) => s !== scope) : [...prev, scope]
    );
  };
  const handleGenerate = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const { rawKey } = generateApiKey(name, env, scopes);
    setRevealedKey(rawKey);
    setName("");
    pushToast("New API key created \u2014 copy it now", "success");
  };
  const curlSnippet = `curl https://api.bai.inc/v1/tasks \\
  -H "Authorization: Bearer bai_live_xxxxxxxx" \\
  -H "Content-Type: application/json"`;
  return <div>
      <PageHeader
    eyebrow="DEVELOPER SECURITY"
    title="Agent API Keys"
    subtitle="Keys authenticate your agents against the BAI task API and MCP gateway. Each key is scoped and shown only once at creation."
    actions={<Button
      onClick={() => {
        setRevealedKey(null);
        setCreateOpen(true);
      }}
    >
            <Plus className="h-3.5 w-3.5" />
            Generate key
          </Button>}
  />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
    label="ACTIVE KEYS"
    value={String(activeCount)}
    helper={`${revokedCount} revoked`}
    icon={<KeyRound className="h-3.5 w-3.5" />}
    iconTone="success"
    progress={38}
    barColor="var(--success)"
  />
        <KpiCard
    label="REQUESTS (24H)"
    value={totalRequests.toLocaleString()}
    helper="across all keys"
    icon={<RefreshCw className="h-3.5 w-3.5" />}
    iconTone="primary"
    progress={38}
    barColor="var(--primary)"
  />
        <KpiCard
    label="LAST ROTATION"
    value="45 days ago"
    helper="90-day policy"
    icon={<Shield className="h-3.5 w-3.5" />}
    iconTone="primary"
    progress={38}
    barColor="var(--primary)"
  />
        <KpiCard
    label="SCOPED PERMISSIONS"
    value={String(AVAILABLE_SCOPES.length)}
    helper="least privilege"
    icon={<ShieldCheck className="h-3.5 w-3.5" />}
    iconTone="success"
    progress={38}
    barColor="var(--success)"
  />
      </div>

      <Card className="mt-5 overflow-hidden">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-[14px] font-semibold text-foreground">Keys</h2>
          <p className="mt-0.5 text-[12px] text-muted-foreground">
            Rotate production keys every 90 days
          </p>
        </div>
        <div className="overflow-x-auto thin-scroll">
          <table className="w-full min-w-[780px] border-collapse text-left">
            <thead>
              <tr className="border-b border-border bg-[#f9fafc]">
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Key</th>
                <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Environment</th>
                <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Scopes</th>
                <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Created</th>
                <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Last Used</th>
                <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">Status</th>
                <th aria-label="Action" className="px-5 py-3 text-right text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {state.apiKeys.map((key) => <tr key={key.id} className="hover:bg-[#fafbfe]">
                  <td className="px-5 py-3.5">
                    <p className="text-[13px] font-semibold text-foreground">{key.name}</p>
                    <p className="font-mono text-[11.5px] text-muted-foreground">{key.masked}</p>
                  </td>
                  <td className="px-3 py-3.5">
                    <span
    className={`inline-flex rounded-full px-2 py-0.5 text-[11.5px] font-medium ${key.environment === "production" ? "bg-accent text-primary" : "bg-secondary text-muted-foreground"}`}
  >
                      {key.environment}
                    </span>
                  </td>
                  <td className="px-3 py-3.5">
                    <div className="flex max-w-[190px] flex-wrap gap-1.5">
                      {key.scopes.map((s) => <span
    key={s}
    className="rounded border border-border bg-white px-1.5 py-0.5 font-mono text-[11px] text-[#4a5263]"
  >
                          {s}
                        </span>)}
                    </div>
                  </td>
                  <td className="px-3 py-3.5 text-[12.5px] text-muted-foreground tabular-nums whitespace-nowrap">
                    {key.created}
                  </td>
                  <td className="px-3 py-3.5 text-[12.5px] text-muted-foreground tabular-nums whitespace-nowrap">
                    {key.lastUsed}
                  </td>
                  <td className="px-3 py-3.5"><StatusPill status={key.status} /></td>
                  <td className="px-5 py-3.5 text-right">
                    {key.status === "Active" ? <button
    type="button"
    onClick={() => {
      revokeApiKey(key.id);
      pushToast(`Revoked key ${key.prefix}`, "warning");
    }}
    className="text-[12.5px] font-medium text-[#3b4252] hover:text-destructive"
  >
                        Revoke
                      </button> : <span className="text-[12.5px] text-muted-foreground">—</span>}
                  </td>
                </tr>)}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="mt-5 overflow-hidden">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-[14px] font-semibold text-foreground">Using your key</h2>
          <p className="mt-0.5 text-[12px] text-muted-foreground">
            Authenticate every request from your agent runtime
          </p>
        </div>
        <div className="p-5">
          <pre className="overflow-x-auto rounded-xl border border-border bg-[#f6f7fb] p-4 font-mono text-[12px] leading-relaxed text-[#242938]">
            {curlSnippet}
          </pre>
        </div>
      </Card>

      <Modal
    open={createOpen}
    onClose={() => setCreateOpen(false)}
    title={revealedKey ? "Copy your new API key" : "Generate API key"}
    subtitle={revealedKey ? "This key will not be shown again. Store it securely in your secrets manager." : "Scopes enforce least-privilege access across the task API."}
  >
        {revealedKey ? <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-[#f6f7fb] px-3.5 py-3">
              <code className="break-all font-mono text-[12.5px] text-foreground">{revealedKey}</code>
              <button
    type="button"
    onClick={() => {
      navigator.clipboard?.writeText(revealedKey).catch(() => {
      });
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }}
    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-white text-foreground hover:bg-secondary"
    aria-label="Copy key"
  >
                {copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
            <div className="flex justify-end">
              <Button onClick={() => setCreateOpen(false)}>Done</Button>
            </div>
          </div> : <form onSubmit={handleGenerate} className="space-y-4">
            <Field label="Key label">
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Production — Ledger Agent" required />
            </Field>
            <Field label="Environment">
              <Select value={env} onChange={(e) => setEnv(e.target.value)}>
                <option value="production">production</option>
                <option value="sandbox">sandbox</option>
              </Select>
            </Field>
            <div className="space-y-2">
              <span className="text-[12.5px] font-medium text-foreground">Scopes</span>
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_SCOPES.map((s) => <button
    key={s}
    type="button"
    onClick={() => toggleScope(s)}
    className={`rounded-lg border px-2.5 py-1 font-mono text-[11.5px] transition-colors ${scopes.includes(s) ? "border-primary bg-accent text-primary font-medium" : "border-border bg-white text-muted-foreground hover:text-foreground"}`}
  >
                    {s}
                  </button>)}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
              <Button type="submit">Generate key</Button>
            </div>
          </form>}
      </Modal>
    </div>;
}
export {
  ApiKeysPage
};
