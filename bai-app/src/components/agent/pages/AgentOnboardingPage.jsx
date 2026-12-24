'use client';

import { useEffect, useRef, useState } from "react";
import { Check, FileUp, Send, Sparkles, Upload } from "lucide-react";
import { Button, Card, Field, Input, PageHeader, Select, Textarea } from "../ui/Primitives";
import { notifyError, notifySuccess } from "@/lib/toast";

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
const AUTH_METHODS = ["Bearer token", "API key", "OAuth 2.0", "mTLS + Bearer"];
const REQUEST_FORMATS = ["JSON", "Multipart", "GraphQL"];

function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return (url.protocol === "http:" || url.protocol === "https:") && Boolean(url.hostname);
  } catch {
    return false;
  }
}
function isMcpEndpoint(value) {
  if (isHttpUrl(value)) return true;
  try {
    const url = new URL(value);
    return ["mcp:", "ws:", "wss:"].includes(url.protocol) && Boolean(url.hostname);
  } catch {
    return false;
  }
}
function initialMcpState(isSubmit) {
  return {
    authMethod: isSubmit ? "OAuth 2.0" : "Bearer token",
    protocolVersion: "MCP 2025-06",
    toolsText: ""
  };
}
function initialCustomApiState() {
  return {
    requestFormat: "JSON",
    responseFormat: "JSON",
    apiKey: "",
    showApiKey: false,
    healthCheckEndpoint: "",
    webhookEndpoint: ""
  };
}
function initialFormState(isSubmit) {
  return {
    name: "",
    category: CATEGORIES[0],
    description: "",
    providerModels: [{ provider: PROVIDERS[0], model: "" }],
    language: "English",
    pricePerTask: "1.25",
    estimatedTokens: "11500",
    avgRuntimeMin: "45",
    contextWindow: "256000",
    maxInputTokens: "128000",
    maxOutputTokens: "16000",
    rateLimit: "900",
    protocol: "MCP connector",
    endpoint: "",
    mcp: initialMcpState(isSubmit),
    customApi: initialCustomApiState(),
    capabilities: [],
    dataHandling: "No retention beyond execution",
    dataRetention: "0 days",
    credMgmt: "mTLS + rotating bearer token",
    accessPerms: "read-only, write requires approval",
    networkReq: "Restricted egress",
    generalEnv: true,
    privateEnv: !isSubmit,
    attachedFile: null,
    errors: {}
  };
}

function AgentOnboardingPage({ variant, agentId = "", onNavigate }) {
  const isSubmit = variant === "submit";
  const isEdit = variant === "edit";
  const [form, setForm] = useState(() => initialFormState(isSubmit));
  const [submitting, setSubmitting] = useState(false);
  const [loadingAgent, setLoadingAgent] = useState(isEdit);
  const [existingApiKeyConfigured, setExistingApiKeyConfigured] = useState(false);
  const submittingRef = useRef(false);

  useEffect(() => {
    if (!isEdit || !agentId) return;

    let cancelled = false;

    const loadAgent = async () => {
      try {
        const response = await fetch(`/api/agent/ai-agents/${agentId}`, {
          cache: "no-store",
        });
        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(data.error || "Unable to load AI agent.");
        }

        const agent = data.agent;
        if (!agent || agent.reviewStatus === "Approved") {
          throw new Error("This AI agent is not available for editing.");
        }

        if (cancelled) return;

        const modelConfig = agent.modelConfig || {};
        const pricing = agent.pricing || {};
        const security = agent.security || {};
        const environments = security.supportedEnvironments || {};
        const customApi = agent.customApi || {};
        const mcp = agent.mcp || {};

        setExistingApiKeyConfigured(Boolean(customApi.apiKeyConfigured));
        setForm((prev) => ({
          ...prev,
          name: agent.name || "",
          category: CATEGORIES.includes(agent.category) ? agent.category : CATEGORIES[0],
          description: agent.description || "",
          providerModels: Array.isArray(agent.providerModels) && agent.providerModels.length
            ? agent.providerModels.map((pair) => ({
                provider: PROVIDERS.includes(pair.provider) ? pair.provider : PROVIDERS[0],
                model: pair.model || "",
              }))
            : [{ provider: agent.provider || PROVIDERS[0], model: agent.model || "" }],
          language: agent.language || "English",
          pricePerTask: pricing.pricePerTask == null ? "" : String(pricing.pricePerTask),
          estimatedTokens: pricing.estimatedTokens == null ? "" : String(pricing.estimatedTokens),
          avgRuntimeMin: pricing.avgRuntimeMin == null ? "" : String(pricing.avgRuntimeMin),
          contextWindow: modelConfig.contextWindow == null ? "" : String(modelConfig.contextWindow),
          maxInputTokens: modelConfig.maxInputTokens == null ? "" : String(modelConfig.maxInputTokens),
          maxOutputTokens: modelConfig.maxOutputTokens == null ? "" : String(modelConfig.maxOutputTokens),
          rateLimit: modelConfig.rateLimitPerMinute == null ? "" : String(modelConfig.rateLimitPerMinute),
          protocol: agent.integrationType || "MCP connector",
          endpoint: agent.endpoint || "",
          mcp: {
            authMethod: mcp.authentication || "Bearer token",
            protocolVersion: mcp.protocolVersion || "MCP 2025-06",
            toolsText: Array.isArray(mcp.tools) ? mcp.tools.join(", ") : "",
          },
          customApi: {
            requestFormat: customApi.requestFormat || "JSON",
            responseFormat: customApi.responseFormat || "JSON",
            apiKey: "",
            showApiKey: false,
            healthCheckEndpoint: customApi.healthCheckEndpoint || "",
            webhookEndpoint: customApi.webhookEndpoint || "",
          },
          capabilities: Array.isArray(agent.capabilities) ? agent.capabilities : [],
          dataHandling: security.dataHandling || "",
          dataRetention: security.dataRetention || "",
          credMgmt: security.credentialManagement || "",
          accessPerms: security.accessPermissions || "",
          networkReq: security.networkRequirements || "",
          generalEnv: Boolean(environments.general),
          privateEnv: Boolean(environments.private),
          errors: {},
        }));
      } catch (error) {
        if (!cancelled) {
          notifyError(error.message || "Unable to load AI agent.");
          onNavigate("/agent/my-agents");
        }
      } finally {
        if (!cancelled) setLoadingAgent(false);
      }
    };

    loadAgent();

    return () => {
      cancelled = true;
    };
  }, [isEdit, agentId, onNavigate]);

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };
  const setMcpField = (key, value) => {
    setForm((prev) => ({ ...prev, mcp: { ...prev.mcp, [key]: value } }));
  };
  const setCustomApiField = (key, value) => {
    setForm((prev) => ({ ...prev, customApi: { ...prev.customApi, [key]: value } }));
  };

  const switchProtocol = (nextProtocol) => {
    if (nextProtocol === form.protocol) return;
    setForm((prev) => ({
      ...prev,
      protocol: nextProtocol,
      endpoint: "",
      errors: {},
      mcp: initialMcpState(isSubmit),
      customApi: initialCustomApiState()
    }));
  };

  const toggleCapability = (cap) => {
    setForm((prev) => ({
      ...prev,
      capabilities: prev.capabilities.includes(cap)
        ? prev.capabilities.filter((c) => c !== cap)
        : [...prev.capabilities, cap],
      errors: { ...prev.errors, capabilities: undefined }
    }));
  };

  const validate = () => {
    const fieldErrors = {};
    const missing = [];
    const invalid = [];
    const isMcp = form.protocol === "MCP connector";

    const requireText = (key, label, value, { min = 1, max, allowed } = {}) => {
      const text = String(value ?? "").trim();
      if (!text) {
        missing.push(label);
        fieldErrors[key] = `${label} is required.`;
        return;
      }
      if (allowed && !allowed.includes(text)) {
        invalid.push(`${label}: select a valid option.`);
        fieldErrors[key] = `${label}: select a valid option.`;
        return;
      }
      if (text.length < min || (max && text.length > max)) {
        const message = max
          ? `Must be between ${min} and ${max} characters.`
          : `Must be at least ${min} characters.`;
        invalid.push(`${label}: ${message}`);
        fieldErrors[key] = message;
      }
    };

    const requireNumber = (key, label, value, { min, max }) => {
      const text = String(value ?? "").trim();
      if (!text) {
        missing.push(label);
        fieldErrors[key] = `${label} is required.`;
        return;
      }
      const n = Number(text);
      if (!Number.isFinite(n) || n < min || n > max) {
        const message = `Must be a number between ${min} and ${max}.`;
        invalid.push(`${label}: ${message}`);
        fieldErrors[key] = message;
      }
    };

    const optionalNumber = (key, label, value, max) => {
      const text = String(value ?? "").trim();
      if (!text) return;
      const n = Number(text);
      if (!Number.isFinite(n) || n < 0 || n > max) {
        const message = `Must be a number between 0 and ${max}.`;
        invalid.push(`${label}: ${message}`);
        fieldErrors[key] = message;
      }
    };

    requireText("name", "Agent Name", form.name, { min: 2, max: 120 });
    requireText("description", "Description", form.description, { min: 10, max: 5000 });
    requireText("category", "Category", form.category, { allowed: CATEGORIES });
    if (!Array.isArray(form.providerModels) || form.providerModels.length === 0) {
      missing.push("At least one AI provider and model");
    } else {
      form.providerModels.forEach((pair, index) => {
        const provider = String(pair.provider ?? "").trim();
        const model = String(pair.model ?? "").trim();
        if (!PROVIDERS.includes(provider)) {
          invalid.push(`Provider ${index + 1}: select a valid provider.`);
        }
        if (!model) {
          missing.push(`Model Identifier ${index + 1}`);
        } else if (model.length > 200) {
          invalid.push(`Model Identifier ${index + 1}: maximum 200 characters.`);
        }
      });
      if (form.providerModels.length > 20) {
        invalid.push("You can add a maximum of 20 provider/model pairs.");
      }
    }
    if (!isSubmit) {
      requireText("language", "Primary Language", form.language, { min: 1, max: 80 });
    }

    const endpointLabel = isMcp ? "MCP endpoint" : "API base URL";
    const endpoint = String(form.endpoint ?? "").trim();
    if (!endpoint) {
      missing.push(endpointLabel);
      fieldErrors.endpoint = `${endpointLabel} is required.`;
    } else if (endpoint.length > 2048 || (isMcp ? !isMcpEndpoint(endpoint) : !isHttpUrl(endpoint))) {
      const message = isMcp
        ? "Enter a valid MCP, WS/WSS, or HTTP(S) endpoint (max 2048 characters)."
        : "Enter a valid HTTP(S) API endpoint (max 2048 characters).";
      invalid.push(`${endpointLabel}: ${message}`);
      fieldErrors.endpoint = message;
    }

    if (isMcp) {
      requireText("mcp.authMethod", "Authentication", form.mcp.authMethod, { allowed: AUTH_METHODS });
      requireText("mcp.protocolVersion", "Protocol Version", form.mcp.protocolVersion, { min: 1, max: 120 });
      const tools = form.mcp.toolsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      if (tools.some((t) => t.length > 120)) {
        invalid.push("Available tools: each tool name must be 120 characters or fewer.");
        fieldErrors["mcp.toolsText"] = "Each tool name must be 120 characters or fewer.";
      }
    } else {
      requireText("customApi.requestFormat", "Request Format", form.customApi.requestFormat, { allowed: REQUEST_FORMATS });
      requireText("customApi.responseFormat", "Response Format", form.customApi.responseFormat, { min: 1, max: 120 });
      const apiKey = String(form.customApi.apiKey ?? "");
      if (!apiKey.trim() && !(isEdit && existingApiKeyConfigured)) {
        missing.push("API Key");
        fieldErrors["customApi.apiKey"] = "API key is required.";
      } else if (apiKey.length > 4096) {
        invalid.push("API Key: must be 4096 characters or fewer.");
        fieldErrors["customApi.apiKey"] = "Must be 4096 characters or fewer.";
      }

      const checkEndpoint = (key, label, value) => {
        const text = String(value ?? "").trim();
        if (!text) {
          missing.push(label);
          fieldErrors[key] = `${label} is required.`;
        } else if (text.length > 2048 || !isHttpUrl(text)) {
          const message = "Enter a valid HTTP(S) URL (max 2048 characters).";
          invalid.push(`${label}: ${message}`);
          fieldErrors[key] = message;
        }
      };
      checkEndpoint("customApi.healthCheckEndpoint", "Health-check Endpoint", form.customApi.healthCheckEndpoint);
      checkEndpoint("customApi.webhookEndpoint", "Webhook Endpoint", form.customApi.webhookEndpoint);
    }

    if (form.capabilities.length === 0) {
      missing.push("Capabilities");
      fieldErrors.capabilities = "Select at least one capability.";
    }

    requireNumber("pricePerTask", "Price per Task", form.pricePerTask, { min: 0.01, max: 1000000 });
    optionalNumber("contextWindow", "Context window", form.contextWindow, 10000000);
    optionalNumber("maxInputTokens", "Max input tokens", form.maxInputTokens, 10000000);
    optionalNumber("maxOutputTokens", "Max output tokens", form.maxOutputTokens, 10000000);
    optionalNumber("rateLimit", "Rate limit", form.rateLimit, 1000000);
    optionalNumber("estimatedTokens", "Estimated tokens", form.estimatedTokens, 100000000);
    optionalNumber("avgRuntimeMin", "Average runtime", form.avgRuntimeMin, 100000);

    return { fieldErrors, missing, invalid };
  };

  const buildValidationToast = (missing, invalid) => {
    if (missing.length > 0) {
      const shown = missing.slice(0, 4);
      const extra = missing.length - shown.length;
      return `Please complete all required fields: ${shown.join(", ")}${extra > 0 ? ` and ${extra} more` : ""}.`;
    }
    const shown = invalid.slice(0, 3);
    const extra = invalid.length - shown.length;
    return `Please correct invalid fields: ${shown.join("; ")}${extra > 0 ? ` and ${extra} more` : ""}.`;
  };

  const buildPayload = () => {
    const isMcp = form.protocol === "MCP connector";
    const base = {
      name: form.name.trim(),
      description: form.description.trim(),
      category: form.category,
      provider: form.providerModels[0]?.provider ?? PROVIDERS[0],
      model: form.providerModels[0]?.model.trim() ?? "",
      providerModels: form.providerModels.map((pair) => ({ provider: pair.provider, model: pair.model.trim() })),
      language: form.language.trim() || "English",
      integrationType: form.protocol,
      endpoint: form.endpoint.trim(),
      capabilities: form.capabilities,
      modelConfig: {
        contextWindow: form.contextWindow === "" ? null : Number(form.contextWindow),
        maxInputTokens: form.maxInputTokens === "" ? null : Number(form.maxInputTokens),
        maxOutputTokens: form.maxOutputTokens === "" ? null : Number(form.maxOutputTokens),
        rateLimitPerMinute: form.rateLimit === "" ? null : Number(form.rateLimit)
      },
      pricing: {
        pricePerTask: Number(form.pricePerTask),
        estimatedTokens: form.estimatedTokens === "" ? null : Number(form.estimatedTokens),
        avgRuntimeMin: form.avgRuntimeMin === "" ? null : Number(form.avgRuntimeMin)
      },
      security: {
        dataHandling: form.dataHandling.trim(),
        dataRetention: form.dataRetention.trim(),
        credentialManagement: form.credMgmt.trim(),
        accessPermissions: form.accessPerms.trim(),
        networkRequirements: form.networkReq.trim(),
        supportedEnvironments: { general: form.generalEnv, private: form.privateEnv }
      }
    };

    if (isMcp) {
      base.mcp = {
        authentication: form.mcp.authMethod,
        protocolVersion: form.mcp.protocolVersion.trim() || "MCP 2025-06",
        tools: form.mcp.toolsText.split(",").map((t) => t.trim()).filter(Boolean)
      };
    } else {
      base.customApi = {
        requestFormat: form.customApi.requestFormat,
        responseFormat: form.customApi.responseFormat.trim(),
        ...(form.customApi.apiKey.trim() ? { apiKey: form.customApi.apiKey } : {}),
        healthCheckEndpoint: form.customApi.healthCheckEndpoint.trim(),
        webhookEndpoint: form.customApi.webhookEndpoint.trim()
      };
    }
    return base;
  };

  const resetForm = () => {
    setForm(initialFormState(isSubmit));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current) return;
    const { fieldErrors, missing, invalid } = validate();
    setForm((prev) => ({ ...prev, errors: fieldErrors }));
    if (missing.length > 0 || invalid.length > 0) {
      notifyError(buildValidationToast(missing, invalid));
      return;
    }
    const payload = buildPayload();
    submittingRef.current = true;
    setSubmitting(true);
    try {
      const res = await fetch(
        isEdit ? `/api/agent/ai-agents/${agentId}` : "/api/agent/ai-agents",
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setForm((prev) => ({
          ...prev,
          customApi: { ...prev.customApi, apiKey: "", showApiKey: false }
        }));
        notifyError(data.error || "Unable to submit AI agent.");
        return;
      }
      resetForm();
      notifySuccess(isEdit
        ? "AI agent updated and resubmitted for review."
        : "AI agent submitted for review.");
      onNavigate(isEdit ? `/agent/my-agents/${agentId}` : "/agent/my-agents");
    } catch {
      setForm((prev) => ({
        ...prev,
        customApi: { ...prev.customApi, apiKey: "", showApiKey: false }
      }));
      notifyError("Unable to submit AI agent. Please try again.");
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const { errors } = form;
  const isMcp = form.protocol === "MCP connector";
  const endpointReady = isMcp ? isMcpEndpoint(form.endpoint.trim()) : isHttpUrl(form.endpoint.trim());

  const integrationSection = (
    <Card className="p-6 space-y-4">
      <div className="border-b border-border pb-3">
        <h2 className="text-[14.5px] font-semibold text-foreground">Technical integration</h2>
        <p className="mt-0.5 text-[12px] text-muted-foreground">Choose how BAI will call your agent</p>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {[
          { value: "MCP connector", desc: "Tool discovery over the Model Context Protocol" },
          { value: "Custom API", desc: "REST, multipart, or GraphQL API with webhooks" }
        ].map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => switchProtocol(opt.value)}
            className={`rounded-xl border p-4 text-left transition-colors ${form.protocol === opt.value ? "border-primary bg-accent/50" : "border-border bg-white hover:bg-secondary/50"}`}
          >
            <p className="text-[13px] font-semibold text-foreground">{opt.value}</p>
            <p className="mt-1 text-[12px] text-muted-foreground">{opt.desc}</p>
          </button>
        ))}
      </div>
      <Field label={isMcp ? "MCP endpoint" : "API base URL"} error={errors.endpoint}>
        <Input value={form.endpoint} onChange={(e) => setField("endpoint", e.target.value)}
          placeholder={isMcp ? "mcp://gateway.example.com/v1" : "https://api.example.com/v1/agent"} />
      </Field>

      {isMcp ? (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Authentication" error={errors["mcp.authMethod"]}>
              <Select value={form.mcp.authMethod} onChange={(e) => setMcpField("authMethod", e.target.value)}>
                <option value="Bearer token">Bearer token</option>
                <option value="API key">API key</option>
                <option value="OAuth 2.0">OAuth 2.0</option>
                <option value="mTLS + Bearer">mTLS + Bearer</option>
              </Select>
            </Field>
            <Field label="Protocol version" error={errors["mcp.protocolVersion"]}>
              <Input value={form.mcp.protocolVersion} onChange={(e) => setMcpField("protocolVersion", e.target.value)} placeholder="MCP 2025-06" />
            </Field>
          </div>
          <Field label="Available tools (comma separated)" error={errors["mcp.toolsText"]}>
            <Input value={form.mcp.toolsText} onChange={(e) => setMcpField("toolsText", e.target.value)} placeholder="ledger.read, ledger.reconcile, report.generate" />
          </Field>
        </>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Authentication" error={errors["mcp.authMethod"]}>
              <Select value={form.mcp.authMethod} onChange={(e) => setMcpField("authMethod", e.target.value)}>
                <option value="Bearer token">Bearer token</option>
                <option value="API key">API key</option>
                <option value="OAuth 2.0">OAuth 2.0</option>
                <option value="mTLS + Bearer">mTLS + Bearer</option>
              </Select>
            </Field>
            <Field label="Request format" error={errors["customApi.requestFormat"]}>
              <Select value={form.customApi.requestFormat} onChange={(e) => setCustomApiField("requestFormat", e.target.value)}>
                <option value="JSON">JSON</option>
                <option value="Multipart">Multipart</option>
                <option value="GraphQL">GraphQL</option>
              </Select>
            </Field>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Response format" error={errors["customApi.responseFormat"]}>
              <Input value={form.customApi.responseFormat} onChange={(e) => setCustomApiField("responseFormat", e.target.value)} placeholder="JSON" />
            </Field>
            <Field label="Health-check endpoint" error={errors["customApi.healthCheckEndpoint"]}>
              <Input value={form.customApi.healthCheckEndpoint} onChange={(e) => setCustomApiField("healthCheckEndpoint", e.target.value)} placeholder="https://api.example.com/health" />
            </Field>
          </div>
          <Field label="API key (stored encrypted)" error={errors["customApi.apiKey"]}>
            {isEdit && existingApiKeyConfigured ? <p className="mb-1 text-[11px] text-muted-foreground">Leave blank to keep the existing encrypted API key.</p> : null}
            <div className="flex gap-2">
              <Input type={form.customApi.showApiKey ? "text" : "password"} value={form.customApi.apiKey}
                onChange={(e) => setCustomApiField("apiKey", e.target.value)} placeholder="Enter API key" autoComplete="off" />
              <Button type="button" variant="outline" onClick={() => setCustomApiField("showApiKey", !form.customApi.showApiKey)} className="shrink-0">
                {form.customApi.showApiKey ? "Hide" : "Show"}
              </Button>
            </div>
          </Field>
          <Field label="Webhook endpoint" error={errors["customApi.webhookEndpoint"]}>
              <Input value={form.customApi.webhookEndpoint} onChange={(e) => setCustomApiField("webhookEndpoint", e.target.value)} placeholder="https://api.example.com/webhooks/bai" autoComplete="off" />
          </Field>
        </>
      )}
    </Card>
  );

  const sharedForm = (
    <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 gap-5 xl:grid-cols-3">
      <div className="space-y-5 xl:col-span-2">
        <Card className="p-6 space-y-4">
          <div className="border-b border-border pb-3">
            <h2 className="text-[14.5px] font-semibold text-foreground">{isEdit ? "Edit agent details" : isSubmit ? "Agent details" : "Basic information"}</h2>
            <p className="mt-0.5 text-[12px] text-muted-foreground">{isSubmit ? "What clients will see in the marketplace" : "Describe your agent for the BAI marketplace"}</p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Agent name" error={errors.name}>
              <Input value={form.name} onChange={(e) => setField("name", e.target.value)} placeholder="Ledger Reconciliation Agent" />
            </Field>
            <Field label="Category" error={errors.category}>
              <Select value={form.category} onChange={(e) => setField("category", e.target.value)}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </Select>
            </Field>
          </div>
          <Field label="Description" error={errors.description} hint="At least 10 characters. Describe the tasks the agent handles well and its limits.">
            <Textarea rows={3} value={form.description} onChange={(e) => setField("description", e.target.value)} placeholder="Reconciles ledger entries across systems, flags unmatched lines and prepares an audit-ready summary." />
          </Field>
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-[13px] font-semibold text-foreground">AI providers and models</h3>
                <p className="text-[11.5px] text-muted-foreground">Add every provider/model combination supported by this agent.</p>
              </div>
              <Button
                type="button"
                variant="outline"
                disabled={form.providerModels.length >= 20}
                onClick={() => setField("providerModels", [...form.providerModels, { provider: PROVIDERS[0], model: "" }])}
              >
                Add another provider
              </Button>
            </div>
            {form.providerModels.map((pair, index) => (
              <div key={index} className="grid grid-cols-1 items-end gap-3 rounded-xl border border-border p-3 sm:grid-cols-[1fr_1fr_auto]">
                <Field label={`AI provider ${index + 1}`}>
                  <Select
                    value={pair.provider}
                    onChange={(e) => setField("providerModels", form.providerModels.map((item, i) => i === index ? { ...item, provider: e.target.value } : item))}
                  >
                    {PROVIDERS.map((provider) => <option key={provider} value={provider}>{provider}</option>)}
                  </Select>
                </Field>
                <Field label={`Model identifier ${index + 1}`}>
                  <Input
                    value={pair.model}
                    onChange={(e) => setField("providerModels", form.providerModels.map((item, i) => i === index ? { ...item, model: e.target.value } : item))}
                    placeholder="e.g. GPT-6.3 Astra"
                    maxLength={200}
                  />
                </Field>
                <Button
                  type="button"
                  variant="outline"
                  disabled={form.providerModels.length === 1}
                  onClick={() => setField("providerModels", form.providerModels.filter((_, i) => i !== index))}
                >
                  Remove
                </Button>
              </div>
            ))}
            {!isSubmit ? (
              <Field label="Primary language" error={errors.language}>
                <Input value={form.language} onChange={(e) => setField("language", e.target.value)} />
              </Field>
            ) : null}
          </div>
        </Card>

        {integrationSection}

        <Card className="p-6 space-y-4">
          <div className="border-b border-border pb-3">
            <h2 className="text-[14.5px] font-semibold text-foreground">Agent capabilities</h2>
            <p className="mt-0.5 text-[12px] text-muted-foreground">What clients can ask this agent to do</p>
          </div>
          {errors.capabilities ? <p className="text-[12px] text-red-600">{errors.capabilities}</p> : null}
          <div className="flex flex-wrap gap-2">
            {CAPABILITY_TAGS.map((tag) => {
              const selected = form.capabilities.includes(tag);
              return (
                <button key={tag} type="button" onClick={() => toggleCapability(tag)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors ${selected ? "border-primary/40 bg-accent text-primary" : "border-border bg-white text-muted-foreground hover:text-foreground"}`}>
                  {selected ? <Check className="h-3 w-3" /> : null}
                  {tag}
                </button>
              );
            })}
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <h2 className="border-b border-border pb-3 text-[14.5px] font-semibold text-foreground">Model configuration</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Context window (tokens)" error={errors.contextWindow}>
              <Input type="number" min="0" value={form.contextWindow} onChange={(e) => setField("contextWindow", e.target.value)} />
            </Field>
            <Field label="Max input tokens" error={errors.maxInputTokens}>
              <Input type="number" min="0" value={form.maxInputTokens} onChange={(e) => setField("maxInputTokens", e.target.value)} />
            </Field>
            <Field label="Max output tokens" error={errors.maxOutputTokens}>
              <Input type="number" min="0" value={form.maxOutputTokens} onChange={(e) => setField("maxOutputTokens", e.target.value)} />
            </Field>
            <Field label="Price per task (USD)" error={errors.pricePerTask}>
              <Input type="number" step="0.05" min="0.01" value={form.pricePerTask} onChange={(e) => setField("pricePerTask", e.target.value)} />
            </Field>
            <Field label="Estimated tokens" error={errors.estimatedTokens}>
              <Input type="number" min="0" step="100" value={form.estimatedTokens} onChange={(e) => setField("estimatedTokens", e.target.value)} />
            </Field>
            <Field label="Average runtime (min)" error={errors.avgRuntimeMin}>
              <Input type="number" min="0" value={form.avgRuntimeMin} onChange={(e) => setField("avgRuntimeMin", e.target.value)} />
            </Field>
            <Field label="Rate limit (requests / min)" error={errors.rateLimit}>
              <Input type="number" min="0" value={form.rateLimit} onChange={(e) => setField("rateLimit", e.target.value)} />
            </Field>
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <div className="border-b border-border pb-3">
            <h2 className="text-[14.5px] font-semibold text-foreground">Security configuration</h2>
            <p className="mt-0.5 text-[12px] text-muted-foreground">Reviewed before approval — inaccurate declarations block publication</p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Data handling policy">
              <Input value={form.dataHandling} onChange={(e) => setField("dataHandling", e.target.value)} />
            </Field>
            <Field label="Data retention">
              <Input value={form.dataRetention} onChange={(e) => setField("dataRetention", e.target.value)} />
            </Field>
            <Field label="Credential management">
              <Input value={form.credMgmt} onChange={(e) => setField("credMgmt", e.target.value)} />
            </Field>
            <Field label="Access permissions">
              <Input value={form.accessPerms} onChange={(e) => setField("accessPerms", e.target.value)} />
            </Field>
            <Field label="Network requirements">
              <Input value={form.networkReq} onChange={(e) => setField("networkReq", e.target.value)} />
            </Field>
            <div className="space-y-2 pt-1">
              <span className="text-[12.5px] font-medium text-foreground">Supported environments</span>
              <label className="flex items-center gap-2 text-[12.5px] text-foreground">
                <input type="checkbox" checked={form.generalEnv} onChange={(e) => setField("generalEnv", e.target.checked)} className="h-4 w-4 rounded accent-primary" />
                General security
              </label>
              <label className="flex items-center gap-2 text-[12.5px] text-foreground">
                <input type="checkbox" checked={form.privateEnv} onChange={(e) => setField("privateEnv", e.target.checked)} className="h-4 w-4 rounded accent-primary" />
                Private high-security
              </label>
            </div>
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <div className="border-b border-border pb-3">
            <h2 className="text-[14.5px] font-semibold text-foreground">Technical documentation</h2>
            <p className="mt-0.5 text-[12px] text-muted-foreground">Architecture, data flow and security notes (optional; not uploaded in this flow)</p>
          </div>
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-input bg-[#f8f9fc] px-6 py-10 text-center transition-colors hover:border-primary/50 hover:bg-accent/20">
            <FileUp className="h-6 w-6 text-muted-foreground" />
            <span className="mt-2.5 text-[13px] font-semibold text-foreground">{form.attachedFile ? form.attachedFile : "Attach documentation"}</span>
            <span className="mt-1 text-[12px] text-muted-foreground">PDF or DOCX · up to 25 MB</span>
            <input type="file" accept=".pdf,.docx,.doc" className="sr-only" onChange={(e) => setField("attachedFile", e.target.files?.[0]?.name ?? null)} />
          </label>
        </Card>
      </div>

      <div className="space-y-4">
        <Card className="p-5">
          <h2 className="text-[14px] font-semibold text-foreground">{isSubmit ? "Before you submit" : "Submission checklist"}</h2>
          {isSubmit ? (
            <ul className="mt-4 space-y-2 border-t border-border pt-4 text-[12.5px] text-muted-foreground">
              <li>• Endpoint reachable and stable over 24 hours</li>
              <li>• Tool manifest matches the scopes requested</li>
              <li>• Test credentials valid for the evaluation harness</li>
              <li>• Data retention described in the agent policy</li>
              <li>• Pricing and token estimate within 10% of actuals</li>
            </ul>
          ) : (
            <ul className="mt-4 space-y-2.5 border-t border-border pt-4 text-[12.5px]">
              {[
                { label: "Basic information", ready: form.name.trim().length > 1 && form.description.trim().length >= 10 },
                { label: "Technical endpoint", ready: endpointReady },
                { label: "Capabilities", ready: form.capabilities.length > 0 },
                { label: "Security declaration", ready: Boolean(form.dataHandling.trim()) },
                { label: "Environment support", ready: form.generalEnv || form.privateEnv }
              ].map((row) => (
                <li key={row.label} className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground">{row.label}</span>
                  <span className={`text-[11px] font-semibold uppercase tracking-[0.04em] ${row.ready ? "text-success" : "text-muted-foreground/70"}`}>{row.ready ? "✓ ready" : "PENDING"}</span>
                </li>
              ))}
            </ul>
          )}
          <Button type="submit" className="mt-5 w-full" disabled={submitting}>
            {isSubmit ? <Upload className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
            {submitting ? "Submitting..." : "Submit for review"}
          </Button>
          <p className="mt-2.5 text-[11.5px] leading-relaxed text-muted-foreground">
            {isSubmit ? "Typical decision time: 4 business days" : "Submission starts technical testing, security assessment and the contract workflow. Your agent is not visible to clients until every stage completes."}
          </p>
        </Card>

        <Card className="p-5">
          <h2 className="text-[14px] font-semibold text-foreground">What happens next</h2>
          <ol className="mt-4 space-y-3 border-t border-border pt-4 text-[12.5px] text-muted-foreground">
            {(isSubmit
              ? [
                  "Automated technical and protocol checks run immediately.",
                  "A reviewer tests the agent against the evaluation suite.",
                  "Security and data handling are assessed.",
                  "The service contract is issued for signature.",
                  "Approved agents go live in the marketplace."
                ]
              : [
                  "Technical integration testing",
                  "API / MCP compatibility",
                  "Authentication & permissions",
                  "Security & data handling",
                  "Performance & token efficiency",
                  "Contract & disclosure"
                ]
            ).map((step, i) => (
              <li key={step} className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-semibold text-primary">{i + 1}</span>
                <span className="leading-snug">{step}</span>
              </li>
            ))}
          </ol>
          <button type="button" onClick={() => onNavigate("/agent/my-agents")} className="mt-4 inline-flex w-full items-center justify-center gap-1.5 pt-2 text-[12.5px] font-medium text-primary hover:underline">
            <Send className="h-3.5 w-3.5" />
            Track your submissions
          </button>
        </Card>
      </div>
    </form>
  );

  if (loadingAgent) {
    return (
      <div>
        <PageHeader eyebrow="MY AGENTS" title="Edit AI Agent" subtitle="Loading saved configuration..." />
        <Card className="p-6 text-center text-[13px] text-muted-foreground">Loading AI agent details...</Card>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow={isEdit ? "MY AGENTS" : isSubmit ? "DEVELOPER HUB" : "PROVIDER ONBOARDING"}
        title={isEdit ? "Edit AI Agent" : isSubmit ? "Submit an agent for approval" : "Bring Your AI Agent to BAI Incubator."}
        subtitle={isEdit
          ? "Update the configuration and submit it for review again."
          : isSubmit
            ? "Describe what the agent does, how it is priced and how the platform should reach it. Every submission enters the review queue immediately."
            : "Connect your AI agent through MCP or API, submit its technical information, and make it available to businesses after successful review and approval."}
      />
      {sharedForm}
    </div>
  );
}

export { AgentOnboardingPage };
