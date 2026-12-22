'use client';

import { useState } from "react";
import { Check, FileUp, Send, Sparkles, Upload } from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext";
import { validateAgentSubmission } from "../lib/workspaceRules";
import { Button, Card, Field, Input, PageHeader, Select, Textarea } from "../ui/Primitives";
const CATEGORIES = [
  "Business Analysis",
  "Financial Reporting",
  "Data Processing",
  "Document Analysis",
  "Workflow Automation",
  "Compliance"
];
const PROVIDERS = ["OpenAI", "Anthropic / Claude", "Google / Gemini", "Alibaba / Qwen", "DeepSeek", "NeuralWorks AI"];
const CAPABILITY_TAGS = [
  "Business analysis",
  "Financial reporting",
  "Data processing",
  "CRM operations",
  "Coding and development",
  "Document analysis",
  "Research",
  "Workflow automation",
  "Custom tasks"
];
function AgentOnboardingPage({
  variant,
  onNavigate
}) {
  const { addAgent, pushToast, state } = useWorkspace();
  const isSubmit = variant === "submit";
  const [name, setName] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [description, setDescription] = useState("");
  const [provider, setProvider] = useState(PROVIDERS[0]);
  const [model, setModel] = useState("");
  const [language, setLanguage] = useState("English");
  const [pricePerTask, setPricePerTask] = useState("1.25");
  const [estimatedTokens, setEstimatedTokens] = useState("11500");
  const [avgRuntimeMin, setAvgRuntimeMin] = useState("45");
  const [contextWindow, setContextWindow] = useState("256000");
  const [maxInputTokens, setMaxInputTokens] = useState("128000");
  const [maxOutputTokens, setMaxOutputTokens] = useState("16000");
  const [rateLimit, setRateLimit] = useState("900");
  const [protocol, setProtocol] = useState("MCP connector");
  const [restProtocol, setRestProtocol] = useState("REST");
  const [endpoint, setEndpoint] = useState("");
  const [authMethod, setAuthMethod] = useState(
    isSubmit ? "OAuth 2.0" : "Bearer token"
  );
  const [protocolVersion, setProtocolVersion] = useState("MCP 2025-06");
  const [integrations, setIntegrations] = useState("");
  const [toolsText, setToolsText] = useState("");
  const [capabilities, setCapabilities] = useState(["Financial reporting", "Data processing"]);
  const [dataHandling, setDataHandling] = useState("No retention beyond execution");
  const [dataRetention, setDataRetention] = useState("0 days");
  const [credMgmt, setCredMgmt] = useState("mTLS + rotating bearer token");
  const [accessPerms, setAccessPerms] = useState("read-only, write requires approval");
  const [networkReq, setNetworkReq] = useState("Restricted egress");
  const [generalEnv, setGeneralEnv] = useState(true);
  const [privateEnv, setPrivateEnv] = useState(!isSubmit);
  const [attachedFile, setAttachedFile] = useState(null);
  const [errors, setErrors] = useState({});
  const toggleCapability = (cap) => {
    setCapabilities(
      (prev) => prev.includes(cap) ? prev.filter((c) => c !== cap) : [...prev, cap]
    );
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    const validation = validateAgentSubmission({ name, endpoint, pricePerTask });
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;
    const created = addAgent({
      name: name.trim(),
      category,
      provider,
      model: model.trim() || "claude-sonnet-4.6",
      description: description.trim() || `${category} agent submitted by ${state.settings.organizationName}.`,
      protocol,
      endpoint: endpoint.trim(),
      authMethod,
      protocolVersion: protocolVersion.trim() || "MCP 2025-06",
      tools: toolsText.split(",").map((t) => t.trim()).filter(Boolean),
      language,
      pricePerTask: Number(pricePerTask),
      estimatedTokens: Number(estimatedTokens) || 11500,
      privateEnv
    });
    pushToast(`${created.name} submitted for approval`, "success");
    onNavigate("/agent/agents");
  };
  if (isSubmit) {
    return <div>
        <PageHeader
      eyebrow="DEVELOPER HUB"
      title="Submit an agent for approval"
      subtitle="Describe what the agent does, how it is priced and how the platform should reach it. Every submission enters the review queue immediately."
    />

        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <div className="space-y-5 xl:col-span-2">
            {
      /* Agent details */
    }
            <Card className="p-6 space-y-4">
              <div className="border-b border-border pb-3">
                <h2 className="text-[14.5px] font-semibold text-foreground">Agent details</h2>
                <p className="mt-0.5 text-[12px] text-muted-foreground">What clients will see in the marketplace</p>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Agent name" error={errors.name}>
                  <Input
      value={name}
      onChange={(e) => setName(e.target.value)}
      placeholder="Ledger Reconciliation Agent"
    />
                </Field>
                <Field label="Category">
                  <Select value={category} onChange={(e) => setCategory(e.target.value)}>
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </Select>
                </Field>
              </div>
              <Field
      label="Description"
      hint="At least 30 characters. Describe the tasks the agent handles well and its limits."
    >
                <Textarea
      rows={3}
      value={description}
      onChange={(e) => setDescription(e.target.value)}
      placeholder="Reconciles ledger entries across QuickBooks and PostgreSQL, flags unmatched lines and prepares an audit-ready summary."
    />
              </Field>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="AI provider">
                  <Select value={provider} onChange={(e) => setProvider(e.target.value)}>
                    {PROVIDERS.map((p) => <option key={p} value={p}>{p}</option>)}
                  </Select>
                </Field>
                <Field label="Model identifier">
                  <Input
      value={model}
      onChange={(e) => setModel(e.target.value)}
      placeholder="claude-sonnet-4.6"
    />
                </Field>
              </div>
            </Card>

            {
      /* Pricing */
    }
            <Card className="p-6 space-y-4">
              <div className="border-b border-border pb-3">
                <h2 className="text-[14.5px] font-semibold text-foreground">Pricing</h2>
                <p className="mt-0.5 text-[12px] text-muted-foreground">Charged per execution, settled through BAI credits</p>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Field label="Price per task (USD)" error={errors.pricePerTask}>
                  <Input type="number" step="0.05" min="0.05" value={pricePerTask} onChange={(e) => setPricePerTask(e.target.value)} />
                </Field>
                <Field label="Estimated tokens">
                  <Input type="number" step="100" value={estimatedTokens} onChange={(e) => setEstimatedTokens(e.target.value)} />
                </Field>
                <Field label="Average runtime (min)">
                  <Input type="number" step="1" value={avgRuntimeMin} onChange={(e) => setAvgRuntimeMin(e.target.value)} />
                </Field>
              </div>
            </Card>

            {
      /* API integration */
    }
            <Card className="p-6 space-y-4">
              <div className="border-b border-border pb-3">
                <h2 className="text-[14.5px] font-semibold text-foreground">API integration</h2>
                <p className="mt-0.5 text-[12px] text-muted-foreground">How the platform reaches and authorises your agent</p>
              </div>
              <Field label="Endpoint" error={errors.endpoint} hint="HTTPS REST endpoint or mcp:// server address.">
                <Input
      value={endpoint}
      onChange={(e) => setEndpoint(e.target.value)}
      placeholder="https://api.yourdomain.com/v1/agent"
    />
              </Field>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Authentication">
                  <Select value={authMethod} onChange={(e) => setAuthMethod(e.target.value)}>
                    <option value="OAuth 2.0">OAuth 2.0</option>
                    <option value="Bearer token">Bearer token</option>
                    <option value="API key">API key</option>
                    <option value="mTLS + Bearer">mTLS + Bearer</option>
                  </Select>
                </Field>
                <Field label="Protocol">
                  <Select value={restProtocol} onChange={(e) => setRestProtocol(e.target.value)}>
                    <option value="REST">REST</option>
                    <option value="MCP">MCP</option>
                    <option value="GraphQL">GraphQL</option>
                  </Select>
                </Field>
                <Field label="Integrations" hint="Comma separated.">
                  <Input value={integrations} onChange={(e) => setIntegrations(e.target.value)} placeholder="QuickBooks, PostgreSQL" />
                </Field>
                <Field label="Tools exposed" hint="Comma separated tool names.">
                  <Input value={toolsText} onChange={(e) => setToolsText(e.target.value)} placeholder="ledger.read, ledger.reconcile" />
                </Field>
              </div>
              <div className="space-y-2 pt-1">
                <span className="text-[12.5px] font-medium text-foreground">Supported environments</span>
                <div className="flex flex-wrap gap-2">
                  <button
      type="button"
      onClick={() => setGeneralEnv((v) => !v)}
      className={`rounded-lg border px-3 py-1.5 text-[12.5px] font-medium transition-colors ${generalEnv ? "border-primary/40 bg-accent text-primary" : "border-border bg-white text-muted-foreground hover:text-foreground"}`}
    >
                    General security
                  </button>
                  <button
      type="button"
      onClick={() => setPrivateEnv((v) => !v)}
      className={`rounded-lg border px-3 py-1.5 text-[12.5px] font-medium transition-colors ${privateEnv ? "border-primary/40 bg-accent text-primary" : "border-border bg-white text-muted-foreground hover:text-foreground"}`}
    >
                    Private server
                  </button>
                </div>
              </div>
            </Card>
          </div>

          {
      /* Right sidebar */
    }
          <div className="space-y-4">
            <Card className="p-5">
              <h2 className="text-[14px] font-semibold text-foreground">Before you submit</h2>
              <p className="mt-0.5 text-[12px] text-muted-foreground">The review team checks these first</p>
              <ul className="mt-4 space-y-2 border-t border-border pt-4 text-[12.5px] text-muted-foreground">
                <li>• Endpoint reachable and stable over 24 hours</li>
                <li>• Tool manifest matches the scopes requested</li>
                <li>• Test credentials valid for the evaluation harness</li>
                <li>• Data retention described in the agent policy</li>
                <li>• Pricing and token estimate within 10% of actuals</li>
              </ul>
              <Button type="submit" className="mt-5 w-full">
                <Upload className="h-3.5 w-3.5" />
                Submit for approval
              </Button>
              <p className="mt-2.5 text-center text-[11.5px] text-muted-foreground">
                Typical decision time: 4 business days
              </p>
            </Card>

            <Card className="p-5">
              <h2 className="text-[14px] font-semibold text-foreground">What happens next</h2>
              <ol className="mt-4 space-y-3 border-t border-border pt-4 text-[12.5px] text-muted-foreground">
                {[
      "Automated technical and protocol checks run immediately.",
      "A reviewer tests the agent against the evaluation suite.",
      "Security and data handling are assessed.",
      "The service contract is issued for signature.",
      "Approved agents go live in the marketplace."
    ].map((step, i) => <li key={step} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-semibold text-primary">
                      {i + 1}
                    </span>
                    <span className="leading-snug">{step}</span>
                  </li>)}
              </ol>
              <button
      type="button"
      onClick={() => onNavigate("/agent/agents")}
      className="mt-4 inline-flex w-full items-center justify-center gap-1.5 pt-2 text-[12.5px] font-medium text-primary hover:underline"
    >
                <Send className="h-3.5 w-3.5" />
                Track your submissions
              </button>
            </Card>
          </div>
        </form>
      </div>;
  }
  const basicReady = name.trim().length > 0;
  const endpointReady = /^https?:\/\/|^mcp:\/\//i.test(endpoint.trim());
  return <div>
      <PageHeader
    eyebrow="PROVIDER ONBOARDING"
    title="Bring Your AI Agent to BAI Incubator."
    subtitle="Connect your AI agent through MCP or API, submit its technical information, and make it available to businesses after successful review and approval."
  />

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          {
    /* 1. Basic information */
  }
          <Card className="p-6 space-y-4">
            <h2 className="border-b border-border pb-3 text-[14.5px] font-semibold text-foreground">
              Basic information
            </h2>
            <Field label="Agent name" error={errors.name}>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="NeuralWorks Ledger Agent" />
            </Field>
            <Field label="Description">
              <Textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe what your agent does, its strengths and its limits." />
            </Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Organization">
                <Input value={state.settings.organizationName} disabled className="bg-[#f3f5fa]" />
              </Field>
              <Field label="Category">
                <Select value={category} onChange={(e) => setCategory(e.target.value)}>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </Select>
              </Field>
              <Field label="Primary language">
                <Input value={language} onChange={(e) => setLanguage(e.target.value)} />
              </Field>
              <Field label="Model / provider">
                <Input value={model} onChange={(e) => setModel(e.target.value)} placeholder="nw-ledger-1" />
              </Field>
            </div>
          </Card>

          {
    /* 2. Technical integration */
  }
          <Card className="p-6 space-y-4">
            <div className="border-b border-border pb-3">
              <h2 className="text-[14.5px] font-semibold text-foreground">Technical integration</h2>
              <p className="mt-0.5 text-[12px] text-muted-foreground">Choose how BAI will call your agent</p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
    { value: "MCP connector", desc: "Tool discovery over the Model Context Protocol" },
    { value: "Custom API", desc: "REST or GraphQL with webhooks" }
  ].map((opt) => <button
    key={opt.value}
    type="button"
    onClick={() => setProtocol(opt.value)}
    className={`rounded-xl border p-4 text-left transition-colors ${protocol === opt.value ? "border-primary bg-accent/50" : "border-border bg-white hover:bg-secondary/50"}`}
  >
                  <p className="text-[13px] font-semibold text-foreground">{opt.value}</p>
                  <p className="mt-1 text-[12px] text-muted-foreground">{opt.desc}</p>
                </button>)}
            </div>
            <Field label={protocol === "MCP connector" ? "MCP endpoint" : "API endpoint"} error={errors.endpoint}>
              <Input
    value={endpoint}
    onChange={(e) => setEndpoint(e.target.value)}
    placeholder="mcp://gateway.neuralworks.ai/v1"
  />
            </Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Authentication">
                <Select value={authMethod} onChange={(e) => setAuthMethod(e.target.value)}>
                  <option value="Bearer token">Bearer token</option>
                  <option value="API key">API key</option>
                  <option value="OAuth 2.0">OAuth 2.0</option>
                  <option value="mTLS + Bearer">mTLS + Bearer</option>
                </Select>
              </Field>
              <Field label="Protocol version">
                <Input value={protocolVersion} onChange={(e) => setProtocolVersion(e.target.value)} />
              </Field>
            </div>
            <Field label="Available tools (comma separated)">
              <Input
    value={toolsText}
    onChange={(e) => setToolsText(e.target.value)}
    placeholder="ledger.read, ledger.reconcile, report.generate"
  />
            </Field>
          </Card>

          {
    /* 3. Agent capabilities */
  }
          <Card className="p-6 space-y-4">
            <div className="border-b border-border pb-3">
              <h2 className="text-[14.5px] font-semibold text-foreground">Agent capabilities</h2>
              <p className="mt-0.5 text-[12px] text-muted-foreground">What clients can ask this agent to do</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {CAPABILITY_TAGS.map((tag) => {
    const selected = capabilities.includes(tag);
    return <button
      key={tag}
      type="button"
      onClick={() => toggleCapability(tag)}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors ${selected ? "border-primary/40 bg-accent text-primary" : "border-border bg-white text-muted-foreground hover:text-foreground"}`}
    >
                    {selected ? <Check className="h-3 w-3" /> : null}
                    {tag}
                  </button>;
  })}
            </div>
          </Card>

          {
    /* 4. Model configuration */
  }
          <Card className="p-6 space-y-4">
            <h2 className="border-b border-border pb-3 text-[14.5px] font-semibold text-foreground">
              Model configuration
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Context window (tokens)">
                <Input type="number" value={contextWindow} onChange={(e) => setContextWindow(e.target.value)} />
              </Field>
              <Field label="Max input tokens">
                <Input type="number" value={maxInputTokens} onChange={(e) => setMaxInputTokens(e.target.value)} />
              </Field>
              <Field label="Max output tokens">
                <Input type="number" value={maxOutputTokens} onChange={(e) => setMaxOutputTokens(e.target.value)} />
              </Field>
              <Field label="Price per task (USD)" error={errors.pricePerTask}>
                <Input type="number" step="0.05" value={pricePerTask} onChange={(e) => setPricePerTask(e.target.value)} />
              </Field>
              <Field label="Rate limit (requests / min)">
                <Input type="number" value={rateLimit} onChange={(e) => setRateLimit(e.target.value)} />
              </Field>
            </div>
          </Card>

          {
    /* 5. Security configuration */
  }
          <Card className="p-6 space-y-4">
            <div className="border-b border-border pb-3">
              <h2 className="text-[14.5px] font-semibold text-foreground">Security configuration</h2>
              <p className="mt-0.5 text-[12px] text-muted-foreground">Reviewed before approval — inaccurate declarations block publication</p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Data handling policy">
                <Input value={dataHandling} onChange={(e) => setDataHandling(e.target.value)} />
              </Field>
              <Field label="Data retention">
                <Input value={dataRetention} onChange={(e) => setDataRetention(e.target.value)} />
              </Field>
              <Field label="Credential management">
                <Input value={credMgmt} onChange={(e) => setCredMgmt(e.target.value)} />
              </Field>
              <Field label="Access permissions">
                <Input value={accessPerms} onChange={(e) => setAccessPerms(e.target.value)} />
              </Field>
              <Field label="Network requirements">
                <Input value={networkReq} onChange={(e) => setNetworkReq(e.target.value)} />
              </Field>
              <div className="space-y-2 pt-1">
                <span className="text-[12.5px] font-medium text-foreground">Supported environments</span>
                <label className="flex items-center gap-2 text-[12.5px] text-foreground">
                  <input type="checkbox" checked={generalEnv} onChange={(e) => setGeneralEnv(e.target.checked)} className="h-4 w-4 rounded accent-primary" />
                  General security
                </label>
                <label className="flex items-center gap-2 text-[12.5px] text-foreground">
                  <input type="checkbox" checked={privateEnv} onChange={(e) => setPrivateEnv(e.target.checked)} className="h-4 w-4 rounded accent-primary" />
                  Private high-security
                </label>
              </div>
            </div>
          </Card>

          {
    /* 6. Technical documentation dropzone */
  }
          <Card className="p-6 space-y-4">
            <div className="border-b border-border pb-3">
              <h2 className="text-[14.5px] font-semibold text-foreground">Technical documentation</h2>
              <p className="mt-0.5 text-[12px] text-muted-foreground">Architecture, data flow and security notes</p>
            </div>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-input bg-[#f8f9fc] px-6 py-10 text-center transition-colors hover:border-primary/50 hover:bg-accent/20">
              <FileUp className="h-6 w-6 text-muted-foreground" />
              <span className="mt-2.5 text-[13px] font-semibold text-foreground">
                {attachedFile ? attachedFile : "Attach documentation"}
              </span>
              <span className="mt-1 text-[12px] text-muted-foreground">PDF or DOCX · up to 25 MB</span>
              <input
    type="file"
    accept=".pdf,.docx,.doc"
    className="sr-only"
    onChange={(e) => setAttachedFile(e.target.files?.[0]?.name ?? null)}
  />
            </label>
          </Card>
        </div>

        {
    /* Right sidebar */
  }
        <div className="space-y-4">
          <Card className="p-5">
            <h2 className="text-[14px] font-semibold text-foreground">Submission checklist</h2>
            <ul className="mt-4 space-y-2.5 border-t border-border pt-4 text-[12.5px]">
              {[
    { label: "Basic information", ready: basicReady },
    { label: "Technical endpoint", ready: endpointReady },
    { label: "Capabilities", ready: capabilities.length > 0 },
    { label: "Security declaration", ready: Boolean(dataHandling.trim()) },
    { label: "Environment support", ready: generalEnv || privateEnv }
  ].map((row) => <li key={row.label} className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground">{row.label}</span>
                  <span
    className={`text-[11px] font-semibold uppercase tracking-[0.04em] ${row.ready ? "text-success" : "text-muted-foreground/70"}`}
  >
                    {row.ready ? "\u2713 ready" : "PENDING"}
                  </span>
                </li>)}
            </ul>
            <Button type="submit" className="mt-5 w-full">
              <Sparkles className="h-3.5 w-3.5" />
              Submit for review
            </Button>
            <p className="mt-2.5 text-[11.5px] leading-relaxed text-muted-foreground">
              Submission starts technical testing, security assessment and the contract workflow. Your agent is not visible to clients until every stage completes.
            </p>
          </Card>

          <Card className="p-5">
            <h2 className="text-[14px] font-semibold text-foreground">What review covers</h2>
            <ol className="mt-4 space-y-2 border-t border-border pt-4 text-[12.5px] text-muted-foreground">
              <li><span className="mr-2 font-semibold text-primary">1</span>Technical integration testing</li>
              <li><span className="mr-2 font-semibold text-primary">2</span>API / MCP compatibility</li>
              <li><span className="mr-2 font-semibold text-primary">3</span>Authentication &amp; permissions</li>
              <li><span className="mr-2 font-semibold text-primary">4</span>Security &amp; data handling</li>
              <li><span className="mr-2 font-semibold text-primary">5</span>Performance &amp; token efficiency</li>
              <li><span className="mr-2 font-semibold text-primary">6</span>Contract &amp; disclosure</li>
            </ol>
          </Card>
        </div>
      </form>
    </div>;
}
export {
  AgentOnboardingPage
};
