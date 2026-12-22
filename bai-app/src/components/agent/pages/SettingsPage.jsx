'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, KeyRound, RefreshCw } from "lucide-react";
import { getCountryByCode, getCountryByName, getCountryOptions } from "@/lib/countries";
import { notifyError, notifySuccess } from "@/lib/toast";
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

const COMPANY_NAME_RE = new RegExp("^[\\p{L}][\\p{L}\\s&.,'()\\-/’]*$", "u");
const CONTACT_NAME_RE = new RegExp("^[\\p{L}\\p{M}]+(?:[\\p{L}\\p{M}\\s'\\-’]*[\\p{L}\\p{M}])?$", "u");
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CONTROL_RE = /[\u0000-\u001F\u007F]/;
const PREF_KEYS = ["notifyTasks", "notifyApprovals", "notifyPayouts", "notifyFailures"];

const EMPTY_FORM = {
  organizationName: "",
  primaryContact: "",
  businessEmail: "",
  website: "",
  country: "",
  countryCode: "",
  organizationType: "",
  notifyTasks: true,
  notifyApprovals: true,
  notifyPayouts: true,
  notifyFailures: true
};

function CountrySelect({
  value,
  options,
  onChange,
  hasError,
  disabled
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef(null);
  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
    };
    const onKeyDown = (event) => {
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
    return options.filter((o) => `${o.label} ${o.keywords ?? ""}`.toLowerCase().includes(q));
  }, [options, query]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`flex h-9 w-full items-center justify-between gap-2 rounded-lg border bg-white px-3 text-left text-[13px] outline-none transition-colors disabled:opacity-50 ${hasError ? "border-destructive/60 bg-destructive/5" : "border-input focus:border-primary/60"}`}
      >
        <span className={`truncate ${selected ? "text-foreground" : "text-muted-foreground/80"}`}>
          {selected ? selected.label : "Select country"}
        </span>
        <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
      </button>
      {open ? (
        <div className="absolute z-30 mt-1 w-full rounded-xl border border-border bg-white shadow-float">
          <div className="border-b border-border p-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search country or code..."
              className="h-8 w-full rounded-lg border border-input bg-white px-2.5 text-[12.5px] text-foreground outline-none focus:border-primary/60"
            />
          </div>
          <div role="listbox" className="thin-scroll max-h-56 overflow-y-auto py-1">
            <button
              type="button"
              onClick={() => { onChange(""); setOpen(false); }}
              className={`block w-full px-3 py-2 text-left text-[12.5px] hover:bg-secondary/60 ${!value ? "font-medium text-primary" : "text-muted-foreground"}`}
            >
              Select country
            </button>
            {filtered.length === 0 ? (
              <p className="px-3 py-2 text-[12px] text-muted-foreground">No matches</p>
            ) : filtered.map((option) => (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={value === option.value}
                onClick={() => { onChange(option.value); setOpen(false); }}
                className={`block w-full px-3 py-2 text-left text-[12.5px] hover:bg-secondary/60 ${value === option.value ? "bg-accent font-medium text-primary" : "text-foreground"}`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function validate(values) {
  const fieldErrors = {};
  const missing = [];
  const invalid = [];
  const v = (key) => String(values[key] ?? "").trim();

  const requireText = (key, label, { min, max, pattern, patternMessage } = {}) => {
    const text = v(key);
    if (!text) {
      missing.push(label);
      fieldErrors[key] = `${label} is required.`;
      return;
    }
    if (text.length < min || text.length > max) {
      const message = `Must be between ${min} and ${max} characters.`;
      invalid.push(`${label}: ${message}`);
      fieldErrors[key] = message;
      return;
    }
    if (pattern && !pattern.test(text)) {
      invalid.push(`${label}: ${patternMessage}`);
      fieldErrors[key] = patternMessage;
    }
  };

  requireText("organizationName", "Organization name", {
    min: 2,
    max: 160,
    pattern: COMPANY_NAME_RE,
    patternMessage: "Use letters, spaces, and common business punctuation only."
  });
  requireText("primaryContact", "Primary contact", {
    min: 2,
    max: 120,
    pattern: CONTACT_NAME_RE,
    patternMessage: "Use letters, spaces, hyphens, and apostrophes only."
  });

  const email = v("businessEmail").toLowerCase();
  if (!email) {
    missing.push("Business email");
    fieldErrors.businessEmail = "Business email is required.";
  } else if (email.length > 254 || !EMAIL_RE.test(email)) {
    const message = "Enter a valid email address.";
    invalid.push(`Business email: ${message}`);
    fieldErrors.businessEmail = message;
  }

  const website = v("website");
  if (!website) {
    missing.push("Website");
    fieldErrors.website = "Website is required.";
  } else if (website.length > 300) {
    const message = "Must be 300 characters or fewer.";
    invalid.push(`Website: ${message}`);
    fieldErrors.website = message;
  } else {
    try {
      const url = new URL(website);
      if (url.protocol !== "http:" && url.protocol !== "https:") {
        const message = "Use a valid HTTP or HTTPS URL.";
        invalid.push(`Website: ${message}`);
        fieldErrors.website = message;
      } else if (!url.hostname.includes(".")) {
        const message = "Include a valid domain.";
        invalid.push(`Website: ${message}`);
        fieldErrors.website = message;
      }
    } catch {
      const message = "Enter a valid URL (for example, https://example.com).";
      invalid.push(`Website: ${message}`);
      fieldErrors.website = message;
    }
  }

  const country = v("country");
  const countryCode = v("countryCode").toUpperCase();
  if (!country || !countryCode) {
    missing.push("Country");
    fieldErrors.country = "Select a country from the list.";
  } else {
    const byCode = getCountryByCode(countryCode);
    const byName = getCountryByName(country);
    if (!byCode || !byName || byCode.code !== byName.code) {
      const message = "Select a valid country from the list.";
      invalid.push(`Country: ${message}`);
      fieldErrors.country = message;
    }
  }

  requireText("organizationType", "Organization type", { min: 2, max: 160 });
  if (CONTROL_RE.test(v("organizationType"))) {
    const message = "Contains invalid characters.";
    invalid.push(`Organization type: ${message}`);
    fieldErrors.organizationType = message;
  }

  return { fieldErrors, missing, invalid };
}

function buildValidationToast(missing, invalid) {
  if (missing.length > 0) {
    const shown = missing.slice(0, 4);
    const extra = missing.length - shown.length;
    return `Please complete all required fields: ${shown.join(", ")}${extra > 0 ? ` and ${extra} more` : ""}.`;
  }
  const shown = invalid.slice(0, 3);
  const extra = invalid.length - shown.length;
  return `Please correct invalid fields: ${shown.join("; ")}${extra > 0 ? ` and ${extra} more` : ""}.`;
}

function SettingsPage({ onNavigate }) {
  const { updateSettings, pushToast } = useWorkspace();
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const [revealSecret, setRevealSecret] = useState(false);
  const [clientSecret, setClientSecret] = useState("nw_sec_91f0c82e7a44d19b");
  const [termsOpen, setTermsOpen] = useState(false);
  const [signingOpen, setSigningOpen] = useState(false);
  const [subscriptionAgents, setSubscriptionAgents] = useState([]);
  const [subscriptionsLoading, setSubscriptionsLoading] = useState(true);
  const [subscriptionsError, setSubscriptionsError] = useState("");
  const countryOptions = useMemo(
    () => getCountryOptions().map((c) => ({
      value: c.code,
      label: `${c.name} (${c.code})`,
      keywords: `${c.name} ${c.code}`
    })),
    []
  );

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const res = await fetch("/api/agent/settings", { cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setLoadError(data.error || "Unable to load settings.");
        return false;
      }
      const settings = { ...EMPTY_FORM, ...(data.settings ?? {}) };
      setForm(settings);
      setErrors({});
      updateSettings(settings);
      return true;
    } catch {
      setLoadError("Unable to load settings.");
      return false;
    } finally {
      setLoading(false);
    }
  }, [updateSettings]);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const loadSubscriptions = useCallback(async () => {
    setSubscriptionsLoading(true);
    setSubscriptionsError("");
    try {
      const res = await fetch("/api/agent/ai-agents", { cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSubscriptionsError(data.error || "Unable to load agent subscriptions.");
        setSubscriptionAgents([]);
        return;
      }
      setSubscriptionAgents(Array.isArray(data.agents) ? data.agents : []);
    } catch {
      setSubscriptionsError("Unable to load agent subscriptions.");
      setSubscriptionAgents([]);
    } finally {
      setSubscriptionsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSubscriptions();
  }, [loadSubscriptions]);

  const saveSettings = useCallback(async (payload) => {
    if (savingRef.current) return false;
    savingRef.current = true;
    setSaving(true);
    try {
      const res = await fetch("/api/agent/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        notifyError(data.error || "Unable to save settings.");
        return false;
      }
      const settings = { ...EMPTY_FORM, ...(data.settings ?? {}) };
      setForm(settings);
      setErrors({});
      updateSettings(settings);
      notifySuccess(data.message || "Organization settings saved.");
      return true;
    } catch {
      notifyError("Unable to save settings. Please try again.");
      return false;
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }, [updateSettings]);

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleCountryChange = (code) => {
    const selected = getCountryByCode(code);
    setForm((prev) => ({
      ...prev,
      country: selected ? selected.name : "",
      countryCode: selected ? selected.code : ""
    }));
    setErrors((prev) => ({ ...prev, country: undefined }));
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (savingRef.current) return;
    const { fieldErrors, missing, invalid } = validate(form);
    setErrors(fieldErrors);
    if (missing.length > 0 || invalid.length > 0) {
      notifyError(buildValidationToast(missing, invalid));
      return;
    }
    await saveSettings(form);
  };

  const handleToggle = async (key, next) => {
    const previous = Boolean(form[key]);
    setForm((prev) => ({ ...prev, [key]: next }));
    const prefs = { onlyPreferences: true };
    for (const prefKey of PREF_KEYS) {
      prefs[prefKey] = prefKey === key ? next : Boolean(form[prefKey]);
    }
    const ok = await saveSettings(prefs);
    if (!ok) {
      setForm((prev) => ({ ...prev, [key]: previous }));
    }
  };

  const rotateSecret = () => {
    const rand = Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10);
    setClientSecret(`nw_sec_${rand}`);
    setRevealSecret(true);
    pushToast("Client secret rotated \u2014 copy the new value now", "success");
  };

  const selectedCountryCode = form.countryCode || (form.country ? getCountryByName(form.country)?.code ?? "" : "");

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
          {loadError ? (
            <Card className="p-5">
              <p className="text-[13px] font-medium text-red-600">{loadError}</p>
              <Button variant="outline" className="mt-3" disabled={loading} onClick={() => void loadSettings()}>
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
                Try again
              </Button>
            </Card>
          ) : null}

          {loading ? (
            <Card className="p-8 text-center text-[13px] text-muted-foreground">Loading settings...</Card>
          ) : null}

          {!loading && !loadError ? (
            <Card>
              <div className="border-b border-border px-5 py-4">
                <h2 className="text-[14px] font-semibold text-foreground">Company information</h2>
              </div>
              <form onSubmit={handleUpdate} noValidate className="space-y-4 p-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label="Organization name" error={errors.organizationName}>
                    <Input
                      value={form.organizationName}
                      onChange={(e) => setField("organizationName", e.target.value)}
                    />
                  </Field>
                  <Field label="Primary contact" error={errors.primaryContact}>
                    <Input
                      value={form.primaryContact}
                      onChange={(e) => setField("primaryContact", e.target.value)}
                    />
                  </Field>
                  <Field label="Business email" error={errors.businessEmail}>
                    <Input
                      type="email"
                      value={form.businessEmail}
                      onChange={(e) => setField("businessEmail", e.target.value)}
                    />
                  </Field>
                  <Field label="Website" error={errors.website}>
                    <Input
                      value={form.website}
                      onChange={(e) => setField("website", e.target.value)}
                    />
                  </Field>
                  <Field label="Country" error={errors.country}>
                    <CountrySelect
                      value={selectedCountryCode}
                      options={countryOptions}
                      onChange={handleCountryChange}
                      hasError={Boolean(errors.country)}
                      disabled={saving}
                    />
                  </Field>
                  <Field label="Organization type" error={errors.organizationType}>
                    <Input
                      value={form.organizationType}
                      onChange={(e) => setField("organizationType", e.target.value)}
                    />
                  </Field>
                </div>
                <div className="pt-1">
                  <Button type="submit" disabled={saving}>
                    {saving ? "Saving..." : "Save changes"}
                  </Button>
                </div>
              </form>
            </Card>
          ) : null}

          <Card className="overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-[14px] font-semibold text-foreground">Agent subscriptions</h2>
              <p className="mt-0.5 text-[12px] text-muted-foreground">
                Registered agents, integration details and review status
              </p>
            </div>
            <div className="space-y-3 p-5">
              {subscriptionsLoading ? (
                <p className="py-4 text-center text-[13px] text-muted-foreground">Loading agent subscriptions...</p>
              ) : subscriptionsError ? (
                <div className="py-3 text-center">
                  <p className="text-[13px] text-destructive">{subscriptionsError}</p>
                  <Button type="button" variant="outline" className="mt-3" onClick={() => void loadSubscriptions()}>
                    <RefreshCw className="h-3.5 w-3.5" />
                    Try again
                  </Button>
                </div>
              ) : subscriptionAgents.length === 0 ? (
                <div className="py-4 text-center">
                  <p className="text-[13px] text-muted-foreground">No AI agents registered yet.</p>
                  <Button type="button" className="mt-3" onClick={() => onNavigate("/agent/register-agent")}>
                    Register agent
                  </Button>
                </div>
              ) : subscriptionAgents.map((agent) => (
                <div
                  key={agent.id}
                  className="flex flex-col gap-3 rounded-xl border border-border px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-foreground">{agent.name}</p>
                    <p className="mt-0.5 text-[12px] text-muted-foreground">
                      {agent.provider} / {agent.model} · ${typeof agent.pricing?.pricePerTask === "number" ? agent.pricing.pricePerTask.toFixed(2) : "—"} / task
                    </p>
                    <p className="mt-1 text-[11.5px] text-muted-foreground">
                      {agent.integrationType} integration
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <StatusPill status={agent.reviewStatus || "Pending"} />
                    <button
                      type="button"
                      onClick={() => onNavigate(`/agent/my-agents/${agent.id}`)}
                      className="text-[12.5px] font-medium text-foreground hover:text-primary"
                    >
                      Manage
                    </button>
                  </div>
                </div>
              ))}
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
    checked={Boolean(form[item.key])}
    disabled={loading || loadError || saving}
    onChange={(next) => {
      void handleToggle(item.key, next);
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
