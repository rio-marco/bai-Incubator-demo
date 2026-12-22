'use client';

import { useState } from "react";
import { KeyRound, RefreshCw } from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext";
import {
  Button,
  Card,
  Field,
  Input,
  Modal,
  PageHeader,
  StatusPill,
  ToggleSwitch
} from "../ui/Primitives";
function SettingsPage({ onNavigate }) {
  const { state, updateSettings, pushToast } = useWorkspace();
  const [form, setForm] = useState(state.settings);
  const [revealSecret, setRevealSecret] = useState(false);
  const [clientSecret, setClientSecret] = useState("nw_sec_91f0c82e7a44d19b");
  const [termsOpen, setTermsOpen] = useState(false);
  const [signingOpen, setSigningOpen] = useState(false);
  const handleSave = (e) => {
    e.preventDefault();
    updateSettings(form);
    pushToast("Organization settings saved", "success");
  };
  const rotateSecret = () => {
    const rand = Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10);
    setClientSecret(`nw_sec_${rand}`);
    setRevealSecret(true);
    pushToast("Client secret rotated \u2014 copy the new value now", "success");
  };
  return <div>
      <PageHeader
    eyebrow="ORGANIZATION"
    title="Settings"
    subtitle="Company information, agent subscriptions and API credentials."
  />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {
    /* Left 2/3 */
  }
        <div className="space-y-5 xl:col-span-2">
          <Card className="overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-[14px] font-semibold text-foreground">Company information</h2>
            </div>
            <form onSubmit={handleSave} className="space-y-4 p-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Organization name">
                  <Input
    value={form.organizationName}
    onChange={(e) => setForm({ ...form, organizationName: e.target.value })}
  />
                </Field>
                <Field label="Primary contact">
                  <Input
    value={form.primaryContact}
    onChange={(e) => setForm({ ...form, primaryContact: e.target.value })}
  />
                </Field>
                <Field label="Business email">
                  <Input
    type="email"
    value={form.businessEmail}
    onChange={(e) => setForm({ ...form, businessEmail: e.target.value })}
  />
                </Field>
                <Field label="Website">
                  <Input
    value={form.website}
    onChange={(e) => setForm({ ...form, website: e.target.value })}
  />
                </Field>
                <Field label="Country">
                  <Input
    value={form.country}
    onChange={(e) => setForm({ ...form, country: e.target.value })}
  />
                </Field>
                <Field label="Organization type">
                  <Input
    value={form.organizationType}
    onChange={(e) => setForm({ ...form, organizationType: e.target.value })}
  />
                </Field>
              </div>
              <div className="pt-1">
                <Button type="submit">Save changes</Button>
              </div>
            </form>
          </Card>

          <Card className="overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-[14px] font-semibold text-foreground">Agent subscriptions</h2>
              <p className="mt-0.5 text-[12px] text-muted-foreground">
                Plan and marketplace listing per agent
              </p>
            </div>
            <div className="space-y-3 p-5">
              {state.agents.map((agent) => <div
    key={agent.id}
    className="flex flex-col gap-3 rounded-xl border border-border px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
  >
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-foreground">{agent.name}</p>
                    <p className="mt-0.5 text-[12px] text-muted-foreground">
                      Standard provider plan · ${agent.pricePerTask.toFixed(2)} / task
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <StatusPill status={agent.status} />
                    <button
    type="button"
    onClick={() => onNavigate(`/agent/agents/${agent.id}/approval`)}
    className="text-[12.5px] font-medium text-foreground hover:text-primary"
  >
                      Manage
                    </button>
                  </div>
                </div>)}
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-[14px] font-semibold text-foreground">API credentials</h2>
              <p className="mt-0.5 text-[12px] text-muted-foreground">
                Used by BAI to call your agent endpoints
              </p>
            </div>
            <div className="space-y-3 p-5">
              <div className="flex items-center justify-between gap-3 rounded-xl border border-border px-4 py-3.5">
                <div className="min-w-0">
                  <p className="text-[12.5px] font-semibold text-foreground">Client ID</p>
                  <p className="mt-0.5 font-mono text-[12px] text-muted-foreground">nw_live_8f3a91c4e2</p>
                </div>
                <StatusPill status="Active" />
              </div>
              <div className="flex items-center justify-between gap-3 rounded-xl border border-border px-4 py-3.5">
                <div className="min-w-0">
                  <p className="text-[12.5px] font-semibold text-foreground">Client secret</p>
                  <p className="mt-0.5 font-mono text-[12px] text-muted-foreground">
                    {revealSecret ? clientSecret : "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022"}
                  </p>
                </div>
                <button
    type="button"
    onClick={() => setRevealSecret((v) => !v)}
    className="shrink-0 text-[12.5px] font-medium text-foreground hover:text-primary"
  >
                  {revealSecret ? "Hide" : "Reveal"}
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button variant="outline" size="sm" onClick={rotateSecret}>
                  <RefreshCw className="h-3.5 w-3.5" />
                  Rotate secret
                </Button>
                <button
    type="button"
    onClick={() => setSigningOpen(true)}
    className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-foreground hover:text-primary"
  >
                  <KeyRound className="h-3.5 w-3.5 text-muted-foreground" />
                  Signing secret
                </button>
              </div>
            </div>
          </Card>
        </div>

        {
    /* Right 1/3 */
  }
        <div className="space-y-4">
          <Card className="overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-[14px] font-semibold text-foreground">Notification preferences</h2>
            </div>
            <div className="space-y-4 p-5">
              {[
    { key: "notifyTasks", label: "New assigned tasks" },
    { key: "notifyApprovals", label: "Review status changes" },
    { key: "notifyPayouts", label: "Payout and invoice events" },
    { key: "notifyFailures", label: "Failed executions" }
  ].map((item) => <div key={item.key} className="flex items-center justify-between gap-3">
                  <span className="text-[12.5px] text-muted-foreground">{item.label}</span>
                  <ToggleSwitch
    label={item.label}
    checked={state.settings[item.key]}
    onChange={(next) => {
      updateSettings({ [item.key]: next });
      setForm((prev) => ({ ...prev, [item.key]: next }));
      pushToast(`${item.label} ${next ? "enabled" : "disabled"}`);
    }}
  />
                </div>)}
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-[14px] font-semibold text-foreground">Marketplace participation</h2>
            </div>
            <div className="p-5">
              <p className="text-[12.5px] leading-relaxed text-muted-foreground">
                Your approved agents are listed publicly. Suspending an agent removes it from matching immediately and prevents new client tasks.
              </p>
              <Button variant="outline" className="mt-4 w-full" onClick={() => setTermsOpen(true)}>
                View participation terms
              </Button>
            </div>
          </Card>
        </div>
      </div>

      <Modal
    open={termsOpen}
    onClose={() => setTermsOpen(false)}
    title="Platform Participation Terms · v2.0"
    subtitle="Accepted by NeuralWorks AI on Dec 6, 2026"
  >
        <div className="space-y-3 text-[13px] leading-relaxed text-muted-foreground">
          <p>
            Providers retain full ownership of model weights and proprietary prompts. BAI retains a 15% marketplace commission on completed billable executions.
          </p>
          <p>
            Agents must maintain HTTPS/MCP availability, return accurate token usage metadata, and never retain client payload data beyond active execution.
          </p>
          <div className="flex justify-end pt-2">
            <Button onClick={() => setTermsOpen(false)}>Close</Button>
          </div>
        </div>
      </Modal>

      <Modal
    open={signingOpen}
    onClose={() => setSigningOpen(false)}
    title="Webhook signing secret"
    subtitle="Verify the X-BAI-Signature header using HMAC-SHA256."
  >
        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-[#f6f7fb] px-4 py-3 font-mono text-[12.5px] text-foreground">
            whsec_bai_77d21c90e84f2a15
          </div>
          <div className="flex justify-end gap-2">
            <Button
    variant="outline"
    onClick={() => {
      navigator.clipboard?.writeText("whsec_bai_77d21c90e84f2a15");
      pushToast("Copied signing secret", "success");
    }}
  >
              Copy secret
            </Button>
            <Button onClick={() => setSigningOpen(false)}>Done</Button>
          </div>
        </div>
      </Modal>
    </div>;
}
export {
  SettingsPage
};
