import {
  AI_AGENT_INTEGRATION_TYPE,
  AI_AGENT_REQUEST_FORMATS,
  type AIAgentIntegrationType,
  type AIAgentRequestFormat,
} from "@/lib/ai-agent-shared";

type Plain = Record<string, unknown>;

const ALLOWED_TOP_LEVEL = new Set([
  "name",
  "description",
  "category",
  "provider",
  "model",
  "providerModels",
  "language",
  "integrationType",
  "endpoint",
  "mcp",
  "customApi",
  "capabilities",
  "modelConfig",
  "pricing",
  "security",
]);

function asObject(value: unknown): Plain | null {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Plain) : null;
}

function readString(value: unknown): string | null {
  if (value === undefined || value === null) return "";
  return typeof value === "string" ? value.trim() : null;
}

function tooLong(value: string, max: number): boolean {
  return value.length > max;
}

function finiteNumber(value: unknown): number | null {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "number" && typeof value !== "string") return null;
  if (typeof value === "string" && !value.trim()) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (url.protocol === "http:" || url.protocol === "https:") && Boolean(url.hostname);
  } catch {
    return false;
  }
}

function isMcpEndpoint(value: string): boolean {
  if (isHttpUrl(value)) return true;
  try {
    const url = new URL(value);
    return (url.protocol === "mcp:" || url.protocol === "wss:" || url.protocol === "ws:") && Boolean(url.hostname);
  } catch {
    return false;
  }
}

function pickAllowed<T extends Plain>(obj: T, allowed: Set<string>): T {
  const out: Plain = {};
  for (const key of Object.keys(obj)) {
    if (allowed.has(key)) out[key] = obj[key];
  }
  return out as T;
}

export type NormalizedAIAgentInput = {
  name: string;
  description: string;
  category: string;
  provider: string;
  model: string;
  providerModels: { provider: string; model: string }[];
  language: string;
  integrationType: AIAgentIntegrationType;
  endpoint: string;
  mcp?: {
    authentication: string;
    protocolVersion: string;
    tools: string[];
  };
  customApi?: {
    requestFormat: AIAgentRequestFormat;
    responseFormat: string;
    apiKeyPlain: string;
    healthCheckEndpoint: string;
    webhookEndpoint: string;
  };
  capabilities: string[];
  modelConfig: {
    contextWindow: number | null;
    maxInputTokens: number | null;
    maxOutputTokens: number | null;
    rateLimitPerMinute: number | null;
  };
  pricing: {
    pricePerTask: number;
    estimatedTokens: number | null;
    avgRuntimeMin: number | null;
  };
  security: {
    dataHandling: string;
    dataRetention: string;
    credentialManagement: string;
    accessPermissions: string;
    networkRequirements: string;
    supportedEnvironments: { general: boolean; private: boolean };
  };
};

export function validateAIAgentCreateInput(
  body: unknown,
  options: { allowMissingApiKey?: boolean } = {},
): { value: NormalizedAIAgentInput } | { error: string; status: 400 } {
  const raw = asObject(body);
  if (!raw) return { error: "Invalid request body.", status: 400 };
  const data = pickAllowed(raw, ALLOWED_TOP_LEVEL);

  const name = readString(data.name);
  const description = readString(data.description);
  const category = readString(data.category);
  const legacyProvider = readString(data.provider);
  const legacyModel = readString(data.model);
  const providerModelsRaw = Array.isArray(data.providerModels) ? data.providerModels : null;
  const providerModels = providerModelsRaw
    ? providerModelsRaw.map((item) => {
        const pair = asObject(item);
        return {
          provider: readString(pair?.provider),
          model: readString(pair?.model),
        };
      })
    : [];
  if (providerModelsRaw && (
    providerModels.length === 0 ||
    providerModels.length > 20 ||
    providerModels.some((pair) => !pair.provider || !pair.model ||
      pair.provider.length > 120 || pair.model.length > 200)
  )) {
    return { error: "Add 1 to 20 valid provider and model pairs.", status: 400 };
  }
  const provider = providerModels[0]?.provider ?? legacyProvider;
  const model = providerModels[0]?.model ?? legacyModel;
  const normalizedProviderModels = providerModelsRaw
    ? providerModels as { provider: string; model: string }[]
    : (provider && model ? [{ provider, model }] : []);
  const language = readString(data.language) || "English";
  const integrationType = readString(data.integrationType) as AIAgentIntegrationType;
  const endpoint = readString(data.endpoint);

  if (name === null || description === null || category === null || provider === null || model === null || language === null || endpoint === null) {
    return { error: "Text fields must be strings.", status: 400 };
  }
  if (name.length < 2) return { error: "Agent name is required.", status: 400 };
  if (tooLong(name, 120)) return { error: "Agent name must be 120 characters or fewer.", status: 400 };
  if (description.length < 10) return { error: "Description must be at least 10 characters.", status: 400 };
  if (tooLong(description, 5000)) return { error: "Description must be 5000 characters or fewer.", status: 400 };
  if (!category) return { error: "Category is required.", status: 400 };
  if (tooLong(category, 120)) return { error: "Category must be 120 characters or fewer.", status: 400 };
  if (!provider) return { error: "Provider is required.", status: 400 };
  if (tooLong(provider, 120)) return { error: "Provider must be 120 characters or fewer.", status: 400 };
  if (!model) return { error: "Model is required.", status: 400 };
  if (tooLong(model, 200)) return { error: "Model must be 200 characters or fewer.", status: 400 };
  if (tooLong(language, 80)) return { error: "Language must be 80 characters or fewer.", status: 400 };
  if (integrationType !== AI_AGENT_INTEGRATION_TYPE.MCP && integrationType !== AI_AGENT_INTEGRATION_TYPE.CUSTOM_API) {
    return { error: "Integration type must be MCP connector or Custom API.", status: 400 };
  }
  if (!endpoint) return { error: "Endpoint is required.", status: 400 };
  if (tooLong(endpoint, 2048)) return { error: "Endpoint must be 2048 characters or fewer.", status: 400 };

  if (integrationType === AI_AGENT_INTEGRATION_TYPE.MCP) {
    if (!isMcpEndpoint(endpoint)) {
      return { error: "MCP endpoint must be a valid MCP, WS/WSS, or HTTP(S) URL.", status: 400 };
    }
  } else {
    if (!isHttpUrl(endpoint)) {
      return { error: "Custom API endpoint must be a valid HTTP(S) URL.", status: 400 };
    }
  }

  const capabilitiesRaw = Array.isArray(data.capabilities) ? data.capabilities : [];
  const capabilities = capabilitiesRaw
    .filter((v): v is string => typeof v === "string")
    .map((v) => v.trim())
    .filter(Boolean)
    .slice(0, 30);
  if (capabilities.length === 0) return { error: "Select at least one capability.", status: 400 };
  if (capabilities.some((c) => tooLong(c, 80))) {
    return { error: "Capability names must be 80 characters or fewer.", status: 400 };
  }

  const modelConfigRaw = asObject(data.modelConfig) ?? {};
  const contextWindow = finiteNumber(modelConfigRaw.contextWindow);
  const maxInputTokens = finiteNumber(modelConfigRaw.maxInputTokens);
  const maxOutputTokens = finiteNumber(modelConfigRaw.maxOutputTokens);
  const rateLimitPerMinute = finiteNumber(modelConfigRaw.rateLimitPerMinute);
  for (const [label, value, max] of [
    ["Context window", contextWindow, 10_000_000],
    ["Max input tokens", maxInputTokens, 10_000_000],
    ["Max output tokens", maxOutputTokens, 10_000_000],
    ["Rate limit", rateLimitPerMinute, 1_000_000],
  ] as const) {
    if (value !== null && (value < 0 || value > max)) {
      return { error: `${label} must be a valid non-negative number.`, status: 400 };
    }
  }

  const pricingRaw = asObject(data.pricing) ?? {};
  const pricePerTask = finiteNumber(pricingRaw.pricePerTask);
  const estimatedTokens = finiteNumber(pricingRaw.estimatedTokens);
  const avgRuntimeMin = finiteNumber(pricingRaw.avgRuntimeMin);
  if (pricePerTask === null || pricePerTask < 0.01 || pricePerTask > 1_000_000) {
    return { error: "Price per task must be at least $0.01.", status: 400 };
  }
  if (estimatedTokens !== null && (estimatedTokens < 0 || estimatedTokens > 100_000_000)) {
    return { error: "Estimated tokens must be a valid non-negative number.", status: 400 };
  }
  if (avgRuntimeMin !== null && (avgRuntimeMin < 0 || avgRuntimeMin > 100000)) {
    return { error: "Average runtime must be a valid non-negative number.", status: 400 };
  }

  const securityRaw = asObject(data.security) ?? {};
  const envRaw = asObject(securityRaw.supportedEnvironments) ?? {};
  const securityFields = [
    ["Data handling policy", readString(securityRaw.dataHandling), 500],
    ["Data retention", readString(securityRaw.dataRetention), 200],
    ["Credential management", readString(securityRaw.credentialManagement), 300],
    ["Access permissions", readString(securityRaw.accessPermissions), 300],
    ["Network requirements", readString(securityRaw.networkRequirements), 300],
  ] as const;
  if (securityFields.some(([, value]) => value === null)) {
    return { error: "Security fields must be strings.", status: 400 };
  }
  for (const [label, value, max] of securityFields) {
    if (value !== null && tooLong(value, max)) {
      return { error: `${label} must be ${max} characters or fewer.`, status: 400 };
    }
  }
  const security = {
    dataHandling: String(securityFields[0][1] ?? ""),
    dataRetention: String(securityFields[1][1] ?? ""),
    credentialManagement: String(securityFields[2][1] ?? ""),
    accessPermissions: String(securityFields[3][1] ?? ""),
    networkRequirements: String(securityFields[4][1] ?? ""),
    supportedEnvironments: {
      general: Boolean(envRaw.general),
      private: Boolean(envRaw.private),
    },
  };

  let mcp: NormalizedAIAgentInput["mcp"];
  let customApi: NormalizedAIAgentInput["customApi"];

  if (integrationType === AI_AGENT_INTEGRATION_TYPE.MCP) {
    const mcpRaw = asObject(data.mcp) ?? {};
    const authentication = readString(mcpRaw.authentication);
    const protocolVersion = readString(mcpRaw.protocolVersion) || "MCP 2025-06";
    if (authentication === null) return { error: "Authentication must be a string.", status: 400 };
    if (tooLong(authentication, 120) || tooLong(protocolVersion, 120)) {
      return { error: "MCP configuration fields are too long.", status: 400 };
    }
    const tools = (Array.isArray(mcpRaw.tools) ? mcpRaw.tools : [])
      .filter((v): v is string => typeof v === "string")
      .map((v) => v.trim())
      .filter(Boolean)
      .slice(0, 100);
    if (tools.some((t) => tooLong(t, 120))) {
      return { error: "MCP tool names must be 120 characters or fewer.", status: 400 };
    }
    mcp = { authentication, protocolVersion, tools };
  } else {
    const apiRaw = asObject(data.customApi) ?? {};
    const requestFormat = readString(apiRaw.requestFormat) as AIAgentRequestFormat;
    const responseFormat = readString(apiRaw.responseFormat);
    const healthCheckEndpoint = readString(apiRaw.healthCheckEndpoint);
    const webhookEndpoint = readString(apiRaw.webhookEndpoint);
    const apiKeyPlain = apiRaw.apiKey === undefined && options.allowMissingApiKey
      ? ""
      : typeof apiRaw.apiKey === "string" ? apiRaw.apiKey : null;

    if (!AI_AGENT_REQUEST_FORMATS.includes(requestFormat)) {
      return { error: "Request format must be JSON, Multipart, or GraphQL.", status: 400 };
    }
    if (responseFormat === null || !responseFormat) return { error: "Response format is required.", status: 400 };
    if (tooLong(responseFormat, 120)) return { error: "Response format must be 120 characters or fewer.", status: 400 };
    if (apiKeyPlain === null) return { error: "API key must be a string.", status: 400 };
    if (!options.allowMissingApiKey && !apiKeyPlain.trim()) {
      return { error: "API key is required.", status: 400 };
    }
    if (apiKeyPlain.length > 4096) return { error: "API key is too long.", status: 400 };
    if (healthCheckEndpoint === null || !healthCheckEndpoint || tooLong(healthCheckEndpoint, 2048) || !isHttpUrl(healthCheckEndpoint)) {
      return { error: "Health-check endpoint must be a valid HTTP(S) URL.", status: 400 };
    }
    if (webhookEndpoint === null || !webhookEndpoint || tooLong(webhookEndpoint, 2048) || !isHttpUrl(webhookEndpoint)) {
      return { error: "Webhook endpoint must be a valid HTTP(S) URL.", status: 400 };
    }

    customApi = {
      requestFormat,
      responseFormat,
      apiKeyPlain,
      healthCheckEndpoint,
      webhookEndpoint,
    };
  }

  return {
    value: {
      name,
      description,
      category,
      provider,
      model,
      providerModels: normalizedProviderModels,
      language,
      integrationType,
      endpoint,
      ...(mcp ? { mcp } : {}),
      ...(customApi ? { customApi } : {}),
      capabilities,
      modelConfig: { contextWindow, maxInputTokens, maxOutputTokens, rateLimitPerMinute },
      pricing: { pricePerTask, estimatedTokens, avgRuntimeMin },
      security,
    },
  };
}

export function toPublicAIAgent(doc: Record<string, unknown>) {
  const customApi = asObject(doc.customApi);
  const mcp = asObject(doc.mcp);
  const pricing = asObject(doc.pricing) ?? {};
  const modelConfig = asObject(doc.modelConfig) ?? {};
  const security = asObject(doc.security) ?? {};
  const env = asObject(security.supportedEnvironments) ?? {};
  const reviewedBy = doc.reviewedByAdminId ? String(doc.reviewedByAdminId) : null;

  return {
    id: String(doc._id),
    name: String(doc.name ?? ""),
    description: String(doc.description ?? ""),
    category: String(doc.category ?? ""),
    provider: String(doc.provider ?? ""),
    model: String(doc.model ?? ""),
    providerModels: Array.isArray(doc.providerModels) && doc.providerModels.length
      ? doc.providerModels
          .map((item) => asObject(item))
          .filter((item): item is Plain => Boolean(item))
          .map((item) => ({
            provider: String(item.provider ?? ""),
            model: String(item.model ?? ""),
          }))
      : [{ provider: String(doc.provider ?? ""), model: String(doc.model ?? "") }],
    language: String(doc.language ?? ""),
    integrationType: String(doc.integrationType ?? ""),
    endpoint: String(doc.endpoint ?? ""),
    capabilities: Array.isArray(doc.capabilities) ? doc.capabilities.map(String) : [],
    modelConfig: {
      contextWindow: typeof modelConfig.contextWindow === "number" ? modelConfig.contextWindow : null,
      maxInputTokens: typeof modelConfig.maxInputTokens === "number" ? modelConfig.maxInputTokens : null,
      maxOutputTokens: typeof modelConfig.maxOutputTokens === "number" ? modelConfig.maxOutputTokens : null,
      rateLimitPerMinute: typeof modelConfig.rateLimitPerMinute === "number" ? modelConfig.rateLimitPerMinute : null,
    },
    pricing: {
      pricePerTask: typeof pricing.pricePerTask === "number" ? pricing.pricePerTask : null,
      estimatedTokens: typeof pricing.estimatedTokens === "number" ? pricing.estimatedTokens : null,
      avgRuntimeMin: typeof pricing.avgRuntimeMin === "number" ? pricing.avgRuntimeMin : null,
    },
    security: {
      dataHandling: String(security.dataHandling ?? ""),
      dataRetention: String(security.dataRetention ?? ""),
      credentialManagement: String(security.credentialManagement ?? ""),
      accessPermissions: String(security.accessPermissions ?? ""),
      networkRequirements: String(security.networkRequirements ?? ""),
      supportedEnvironments: {
        general: Boolean(env.general),
        private: Boolean(env.private),
      },
    },
    mcp: mcp
      ? {
          authentication: String(mcp.authentication ?? ""),
          protocolVersion: String(mcp.protocolVersion ?? ""),
          tools: Array.isArray(mcp.tools) ? mcp.tools.map(String) : [],
        }
      : null,
    customApi: customApi
      ? {
          requestFormat: String(customApi.requestFormat ?? ""),
          responseFormat: String(customApi.responseFormat ?? ""),
          healthCheckEndpoint: String(customApi.healthCheckEndpoint ?? ""),
          webhookEndpoint: String(customApi.webhookEndpoint ?? ""),
          apiKeyConfigured: Boolean(customApi.apiKeyConfigured),
        }
      : null,
    reviewStatus: String(doc.reviewStatus ?? ""),
    reviewerComments: String(doc.reviewerComments ?? ""),
    reviewedAt: doc.reviewedAt ? new Date(doc.reviewedAt as string | Date).toISOString() : null,
    reviewedByAdminId: reviewedBy,
    createdAt: doc.createdAt ? new Date(doc.createdAt as string | Date).toISOString() : null,
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt as string | Date).toISOString() : null,
  };
}
