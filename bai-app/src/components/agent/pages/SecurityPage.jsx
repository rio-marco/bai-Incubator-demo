'use client';

import { useState } from "react";
import { KeyRound, ShieldAlert, ShieldCheck } from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext";
import {
  Button,
  Card,
  Field,
  Input,
  Modal,
  PageHeader,
  Select,
  StatusPill,
  Textarea,
  ToggleSwitch
} from "../ui/Primitives";
function SecurityPage() {
  const { state, generateApiKey, rotateApiKey, revokeApiKey, updateSettings, pushToast } = useWorkspace();
  const [createOpen, setCreateOpen] = useState(false);
  const [keyName, setKeyName] = useState("");
  const [env, setEnv] = useState("production");
  const [allowlistOpen, setAllowlistOpen] = useState(false);
  const [allowlistText, setAllowlistText] = useState(state.settings.ipAllowlist.join("\n"));
  const handleCreateKey = (e) => {
    e.preventDefault();
    if (!keyName.trim()) return;
    const { record } = generateApiKey(keyName, env, ["tasks:read", "tasks:write"]);
    pushToast(`Created key ${record.name}`, "success");
    setKeyName("");
    setCreateOpen(false);
  };
  const handleSaveAllowlist = (e) => {
    e.preventDefault();
    const lines = allowlistText.split("\n").map((l) => l.trim()).filter(Boolean);
    updateSettings({ ipAllowlist: lines });
    setAllowlistOpen(false);
    pushToast("IP allowlist updated", "success");
  };
  return <div>
      <PageHeader
    eyebrow="ORGANIZATION"
    title="Security"
    subtitle="API keys, access logs and authentication policy for your organization."
  />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {
    /* Left 2/3: API keys */
  }
        <Card className="min-w-0 overflow-hidden xl:col-span-2">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-[14px] font-semibold text-foreground">API keys</h2>
            <p className="mt-0.5 text-[12px] text-muted-foreground">
              Rotate any key that may have been exposed
            </p>
          </div>
          <div className="space-y-3 p-5">
            {state.apiKeys.map((key) => <div key={key.id} className="rounded-xl border border-border p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-foreground">{key.name}</p>
                    <p className="mt-0.5 font-mono text-[12px] text-muted-foreground">{key.masked}</p>
                    <p className="mt-1 text-[11.5px] text-muted-foreground">
                      Created {key.created} · last used {key.lastUsed}
                    </p>
                  </div>
                  <StatusPill status={key.status} />
                </div>
                {key.status === "Active" ? <div className="mt-3 flex items-center gap-3">
                    <Button
    variant="outline"
    size="sm"
    onClick={() => {
      rotateApiKey(key.id);
      pushToast(`Rotated key ${key.name}`, "success");
    }}
  >
                      Rotate
                    </Button>
                    <button
    type="button"
    onClick={() => {
      revokeApiKey(key.id);
      pushToast(`Revoked ${key.prefix}`, "warning");
    }}
    className="text-[12.5px] font-medium text-muted-foreground hover:text-destructive"
  >
                      Revoke
                    </button>
                  </div> : null}
              </div>)}

            <Button className="mt-1" onClick={() => setCreateOpen(true)}>
              <KeyRound className="h-3.5 w-3.5" />
              Create key
            </Button>
          </div>
        </Card>

        {
    /* Right 1/3: Auth policy + IP allowlist */
  }
        <div className="space-y-4">
          <Card className="overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-[14px] font-semibold text-foreground">Authentication policy</h2>
            </div>
            <div className="space-y-4 p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[13px] font-semibold text-foreground">Require two-factor authentication</p>
                  <p className="text-[11.5px] text-muted-foreground">Applies to all team members</p>
                </div>
                <ToggleSwitch
    label="Require two-factor authentication"
    checked={state.settings.enforceTwoFactor}
    onChange={(next) => {
      updateSettings({ enforceTwoFactor: next });
      pushToast(`2FA enforcement ${next ? "enabled" : "disabled"}`);
    }}
  />
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
                <div>
                  <p className="text-[13px] font-semibold text-foreground">Single sign-on (SAML)</p>
                  <p className="text-[11.5px] text-muted-foreground">Okta or Azure AD</p>
                </div>
                <ToggleSwitch
    label="Single sign-on (SAML)"
    checked={state.settings.ssoEnabled}
    onChange={(next) => {
      updateSettings({ ssoEnabled: next });
      pushToast(`SAML SSO ${next ? "enabled" : "disabled"}`);
    }}
  />
              </div>
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-[14px] font-semibold text-foreground">IP allowlist</h2>
            </div>
            <div className="p-5">
              <p className="text-[12px] text-muted-foreground">
                Only these ranges may call your MCP endpoints from BAI.
              </p>
              <div className="mt-3 space-y-2">
                {state.settings.ipAllowlist.map((cidr) => <div
    key={cidr}
    className="rounded-lg bg-[#f3f5fa] px-3 py-2 font-mono text-[12px] text-foreground"
  >
                    {cidr}
                  </div>)}
              </div>
              <Button
    variant="outline"
    size="sm"
    className="mt-3.5"
    onClick={() => {
      setAllowlistText(state.settings.ipAllowlist.join("\n"));
      setAllowlistOpen(true);
    }}
  >
                Edit allowlist
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {
    /* Bottom: Access log */
  }
      <Card className="mt-5 overflow-hidden">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-[14px] font-semibold text-foreground">Access log</h2>
          <p className="mt-0.5 text-[12px] text-muted-foreground">
            Recent authentication and API activity
          </p>
        </div>
        <ul className="divide-y divide-border">
          {state.auditLogs.map((log) => <li key={log.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
              <div className="flex min-w-0 items-center gap-3">
                {log.severity === "warning" ? <ShieldAlert className="h-4 w-4 shrink-0 text-destructive" /> : <ShieldCheck className="h-4 w-4 shrink-0 text-success" />}
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold text-foreground">{log.actor}</p>
                  <p className="truncate text-[12px] text-muted-foreground">{log.event}</p>
                </div>
              </div>
              <span className="shrink-0 text-[12px] text-muted-foreground tabular-nums whitespace-nowrap">
                {log.timestamp}
              </span>
            </li>)}
        </ul>
      </Card>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create API key">
        <form onSubmit={handleCreateKey} className="space-y-4">
          <Field label="Key label">
            <Input
    value={keyName}
    onChange={(e) => setKeyName(e.target.value)}
    placeholder="e.g. Production · MCP gateway"
    required
  />
          </Field>
          <Field label="Environment">
            <Select value={env} onChange={(e) => setEnv(e.target.value)}>
              <option value="production">Production</option>
              <option value="sandbox">Sandbox</option>
            </Select>
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="submit">Create key</Button>
          </div>
        </form>
      </Modal>

      <Modal
    open={allowlistOpen}
    onClose={() => setAllowlistOpen(false)}
    title="Edit IP allowlist"
    subtitle="Enter one CIDR range per line."
  >
        <form onSubmit={handleSaveAllowlist} className="space-y-4">
          <Field label="Allowed CIDR blocks">
            <Textarea
    rows={4}
    value={allowlistText}
    onChange={(e) => setAllowlistText(e.target.value)}
    className="font-mono text-[12.5px]"
  />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setAllowlistOpen(false)}>Cancel</Button>
            <Button type="submit">Save allowlist</Button>
          </div>
        </form>
      </Modal>
    </div>;
}
export {
  SecurityPage
};
