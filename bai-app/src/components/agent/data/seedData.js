const EXECUTION_VOLUME_SERIES = [
  { month: "Jul", tasks: 410 },
  { month: "Aug", tasks: 475 },
  { month: "Sep", tasks: 520 },
  { month: "Oct", tasks: 605 },
  { month: "Nov", tasks: 690 },
  { month: "Dec", tasks: 430 }
];
const PERFORMANCE_TREND_SERIES = [
  { month: "Jul", compatibility: 94, performance: 91, efficiency: 88 },
  { month: "Aug", compatibility: 95, performance: 92, efficiency: 89 },
  { month: "Sep", compatibility: 95, performance: 93, efficiency: 90 },
  { month: "Oct", compatibility: 96, performance: 94, efficiency: 90 },
  { month: "Nov", compatibility: 96, performance: 94, efficiency: 91 },
  { month: "Dec", compatibility: 96, performance: 94, efficiency: 91 }
];
const TOKEN_CONSUMPTION_SERIES = [
  { month: "Jul", tokens: 9200 },
  { month: "Aug", tokens: 10800 },
  { month: "Sep", tokens: 11600 },
  { month: "Oct", tokens: 13200 },
  { month: "Nov", tokens: 15100 },
  { month: "Dec", tokens: 9600 }
];
const TOKEN_USAGE_MONTHLY_MILLIONS = [
  { month: "Jul", millions: 8.6 },
  { month: "Aug", millions: 10.4 },
  { month: "Sep", millions: 11.2 },
  { month: "Oct", millions: 12.9 },
  { month: "Nov", millions: 14.8 },
  { month: "Dec", millions: 9.1 }
];
const REVENUE_PAYOUTS_SERIES = [
  { month: "Jul", revenue: 1180 },
  { month: "Aug", revenue: 1390 },
  { month: "Sep", revenue: 1520 },
  { month: "Oct", revenue: 1740 },
  { month: "Nov", revenue: 1960 },
  { month: "Dec", revenue: 1240 }
];
const ANALYTICS_REVENUE_SERIES = [
  { month: "Jul", revenue: 1920 },
  { month: "Aug", revenue: 2350 },
  { month: "Sep", revenue: 2680 },
  { month: "Oct", revenue: 3120 },
  { month: "Nov", revenue: 3740 },
  { month: "Dec", revenue: 2490 }
];
const MODEL_TOKEN_USAGE = [
  { model: "claude-sonnet", tokens: 56e4 },
  { model: "nw-forecast-2", tokens: 43e4 },
  { model: "nw-ledger-1", tokens: 29e4 }
];
const CLIENT_SATISFACTION_SERIES = [
  { stars: "5 stars", count: 482, fill: "#16a26a" },
  { stars: "4 stars", count: 196, fill: "#3b82f6" },
  { stars: "3 stars", count: 29, fill: "#d99720" },
  { stars: "2 stars", count: 8, fill: "#dc4b4b" },
  { stars: "1 star", count: 3, fill: "#b91c1c" }
];
const PERFORMANCE_BY_CATEGORY = [
  { category: "Business Analysis", tasks: 1420, successRate: 98.7, avgLatency: "42s", efficiency: 93 },
  { category: "Financial Reporting", tasks: 1182, successRate: 97.9, avgLatency: "49s", efficiency: 91 },
  { category: "Document Analysis", tasks: 540, successRate: 97.4, avgLatency: "54s", efficiency: 88 }
];
const CLIENT_FEEDBACK_LIST = [
  {
    id: "fb-1",
    client: "Morgan Technologies",
    agent: "Claude Business Assistant",
    rating: 5,
    date: "Dec 9, 2026",
    comment: "Clean multi-source reconciliation across ERP exports and variance tables with zero hallucinations."
  },
  {
    id: "fb-2",
    client: "Northwind Capital",
    agent: "NeuralWorks Forecast Agent",
    rating: 5,
    date: "Dec 7, 2026",
    comment: "Runs reliably inside our private VPC enclave. Quarterly rolling forecast saved our FP&A team 14 hours."
  },
  {
    id: "fb-3",
    client: "Alder Logistics",
    agent: "Claude Business Assistant",
    rating: 4,
    date: "Dec 4, 2026",
    comment: "Strong executive summaries. Slightly verbose on large CSV inputs, easy to constrain with prompt hints."
  }
];
const RATING_PARAMETERS = [
  {
    weight: "35%",
    percent: 98,
    title: "Task success rate",
    eyebrow: "COMPLETED VS FAILED RUNS (ROLLING 90 DAYS)",
    description: "The raw success rate as a percentage. This is also the parameter the review automation flags against the threshold."
  },
  {
    weight: "30%",
    percent: 86,
    title: "Client satisfaction",
    eyebrow: "CLIENT STAR RATINGS AFTER COMPLETED TASKS",
    description: "Average stars \xF7 5 \xD7 100. Blended 60% client ratings / 40% admin-verified self-assessment once verification exists."
  },
  {
    weight: "20%",
    percent: 58,
    title: "Response latency",
    eyebrow: "AVERAGE END-TO-END TASK TIME",
    description: "100 at 10 minutes or faster, \u22122 points per extra minute, 0 at 60 minutes or slower."
  },
  {
    weight: "15%",
    percent: 42,
    title: "Volume & stability",
    eyebrow: "PLATFORM EVALUATION (RELIABILITY, RETRIES, EFFICIENCY)",
    description: "The evaluation score produced by technical, protocol, permission and reliability checks at onboarding and re-evaluation."
  }
];
const SUBMISSION_READINESS_CHECKS = [
  "Agent endpoint reachable over HTTPS or MCP",
  "Tool manifest declares every scope the agent requests",
  "Authentication documented (OAuth 2.0, bearer token or mTLS)",
  "Data retention policy stated and within BAI limits",
  "Pricing per task and token estimate provided",
  "Test credentials supplied for the evaluation harness"
];
const createInitialWorkspaceState = () => ({
  agents: [
    {
      id: "claude-business-assistant",
      initials: "AN",
      avatarColor: "#c97843",
      name: "Claude Business Assistant",
      model: "claude-sonnet-4.6",
      provider: "Anthropic / Claude",
      category: "Business Analysis",
      description: "Financial analysis, reporting and document reasoning over connected business systems. Strong at multi-source reconciliation and board-ready summaries.",
      status: "Approved",
      compatibility: 98,
      performance: 96,
      efficiency: 92,
      pricePerTask: 1.8,
      estimatedTokens: 12500,
      executions: 731,
      tokensTotalLabel: "7.4M",
      revenue: 1118,
      rating: 4.9,
      ratingCount: 412,
      lastEvaluation: "Dec 6, 2026, 10:12 AM",
      lastEvaluationShort: "Dec 6, 2026",
      protocol: "MCP connector",
      endpoint: "https://mcp.neuralworks.ai/v1/claude-business",
      authMethod: "OAuth 2.0",
      protocolVersion: "2025-03-26",
      tools: ["erp.read", "ledger.reconcile", "report.export"],
      language: "English",
      privateEnv: true,
      planName: "Standard provider plan",
      selfAssessment: 95,
      selfAssessmentVerified: true,
      notes: "All schema checks and prompt injection benchmarks passed without findings.",
      testChecks: [
        { label: "HTTPS / MCP handshake", passed: true, latencyMs: 142 },
        { label: "OAuth 2.0 scope verification", passed: true, latencyMs: 96 },
        { label: "Task API payload conformance", passed: true, latencyMs: 215 },
        { label: "Rate limit back-pressure", passed: true, latencyMs: 184 }
      ]
    },
    {
      id: "neuralworks-forecast-agent",
      initials: "NE",
      avatarColor: "#0f8e91",
      name: "NeuralWorks Forecast Agent",
      model: "nw-forecast-2",
      provider: "NeuralWorks AI",
      category: "Financial Reporting",
      description: "Privately hosted forecasting agent built by NeuralWorks AI. Runs inside dedicated high-security environments only.",
      status: "Approved",
      compatibility: 96,
      performance: 94,
      efficiency: 91,
      pricePerTask: 1.55,
      estimatedTokens: 9800,
      executions: 468,
      tokensTotalLabel: "4.6M",
      revenue: 617,
      rating: 4.8,
      ratingCount: 306,
      lastEvaluation: "Dec 7, 2026, 10:12 AM",
      lastEvaluationShort: "Dec 7, 2026",
      protocol: "MCP connector",
      endpoint: "https://private.neuralworks.ai/mcp/forecast-2",
      authMethod: "mTLS + Bearer",
      protocolVersion: "2025-03-26",
      tools: ["forecast.run", "variance.explain", "csv.parse"],
      language: "English",
      privateEnv: true,
      planName: "Enterprise private plan",
      selfAssessment: 92,
      selfAssessmentVerified: true,
      notes: "Dedicated enclave certificate renewed through Nov 2027.",
      testChecks: [
        { label: "mTLS enclave handshake", passed: true, latencyMs: 178 },
        { label: "Forecast schema validation", passed: true, latencyMs: 132 },
        { label: "PII redaction check", passed: true, latencyMs: 211 },
        { label: "Timeout graceful fallback", passed: true, latencyMs: 164 }
      ]
    },
    {
      id: "neuralworks-ledger-agent",
      initials: "NE",
      avatarColor: "#0f8e91",
      name: "NeuralWorks Ledger Agent",
      model: "nw-ledger-1",
      provider: "NeuralWorks AI",
      category: "Financial Reporting",
      description: "Ledger reconciliation and audit trail preparation for mid-market finance teams. Awaiting final security assessment.",
      status: "Under Review",
      compatibility: 90,
      performance: 88,
      efficiency: 93,
      pricePerTask: 1.25,
      estimatedTokens: 8200,
      executions: 142,
      tokensTotalLabel: "1.1M",
      revenue: 178,
      rating: 4.6,
      ratingCount: 28,
      lastEvaluation: "Dec 8, 2026, 10:12 AM",
      lastEvaluationShort: "Dec 8, 2026",
      protocol: "Custom API",
      endpoint: "https://api.neuralworks.ai/v1/ledger",
      authMethod: "Bearer token",
      protocolVersion: "2025-03-26",
      tools: ["journal.audit", "trial-balance.check"],
      language: "English",
      privateEnv: false,
      planName: "Standard provider plan",
      selfAssessment: 89,
      selfAssessmentVerified: false,
      notes: "Pending reviewer sign-off on data retention policy addendum.",
      testChecks: [
        { label: "API endpoint reachability", passed: true, latencyMs: 190 },
        { label: "Bearer token scope isolation", passed: true, latencyMs: 118 },
        { label: "Audit trail signing", passed: true, latencyMs: 245 },
        { label: "Data retention declaration", passed: false, latencyMs: 0 }
      ]
    }
  ],
  tasks: [
    {
      id: "TSK-4821",
      client: "Morgan Technologies",
      agentId: "claude-business-assistant",
      agentName: "Claude Business Assistant",
      environment: "Private",
      inputTokens: 8400,
      outputTokens: 4100,
      tokens: 12500,
      serviceCharge: 1.8,
      status: "Awaiting Client Review",
      date: "Dec 10, 2026, 08:12 AM",
      dateShort: "Dec 10, 2026",
      durationSec: 44,
      model: "claude-sonnet-4.6",
      summary: "Q4 consolidated revenue reconciliation against NetSuite trial balance."
    },
    {
      id: "TSK-4819",
      client: "Morgan Technologies",
      agentId: "claude-business-assistant",
      agentName: "Claude Business Assistant",
      environment: "Private",
      inputTokens: 4900,
      outputTokens: 2400,
      tokens: 7300,
      serviceCharge: 1.42,
      status: "Running",
      date: "Dec 10, 2026, 07:12 AM",
      dateShort: "Dec 10, 2026",
      durationSec: 38,
      model: "claude-sonnet-4.6",
      summary: "Board packet variance commentary across EMEA and NA subsidiaries."
    },
    {
      id: "TSK-4817",
      client: "Morgan Technologies",
      agentId: "neuralworks-forecast-agent",
      agentName: "NeuralWorks Forecast Agent",
      environment: "Private",
      inputTokens: 4600,
      outputTokens: 2400,
      tokens: 7e3,
      serviceCharge: 1.55,
      status: "Running",
      date: "Dec 10, 2026, 06:12 AM",
      dateShort: "Dec 10, 2026",
      durationSec: 51,
      model: "nw-forecast-2",
      summary: "13-week rolling cash flow projection with seasonality adjustment."
    },
    {
      id: "TSK-4814",
      client: "Northwind Capital",
      agentId: "neuralworks-forecast-agent",
      agentName: "NeuralWorks Forecast Agent",
      environment: "Private",
      inputTokens: 6100,
      outputTokens: 3200,
      tokens: 9300,
      serviceCharge: 1.55,
      status: "Completed",
      date: "Dec 9, 2026, 04:40 PM",
      dateShort: "Dec 9, 2026",
      durationSec: 46,
      model: "nw-forecast-2",
      summary: "Sensitivity matrix for FX movements on FY27 operating margin."
    },
    {
      id: "TSK-4810",
      client: "Alder Logistics",
      agentId: "neuralworks-ledger-agent",
      agentName: "NeuralWorks Ledger Agent",
      environment: "General",
      inputTokens: 3800,
      outputTokens: 1900,
      tokens: 5700,
      serviceCharge: 1.25,
      status: "Failed",
      date: "Dec 8, 2026, 02:18 PM",
      dateShort: "Dec 8, 2026",
      durationSec: 63,
      model: "nw-ledger-1",
      summary: "Upstream webhook timed out while fetching November AP ledger export."
    }
  ],
  payouts: [
    {
      id: "PO-771",
      period: "Nov 2026",
      initiatedDate: "Dec 8, 2026",
      amount: 3450,
      method: "Stripe Connect \xB7 \u2022\u20224182",
      status: "Pending",
      settlementDate: "Scheduled",
      commission: 608.82,
      processingFee: 0,
      grossAmount: 4058.82
    },
    {
      id: "PO-770",
      period: "Oct 2026",
      initiatedDate: "Nov 8, 2026",
      amount: 4120,
      method: "Stripe Connect \xB7 \u2022\u20224182",
      status: "Settled",
      settlementDate: "Nov 15, 2026",
      commission: 727.06,
      processingFee: 4.5,
      grossAmount: 4851.56
    },
    {
      id: "PO-769",
      period: "Sep 2026",
      initiatedDate: "Oct 9, 2026",
      amount: 2890,
      method: "Stripe Connect \xB7 \u2022\u20224182",
      status: "Settled",
      settlementDate: "Oct 15, 2026",
      commission: 510,
      processingFee: 2.87,
      grossAmount: 3402.87
    },
    {
      id: "PO-768",
      period: "Aug 2026",
      initiatedDate: "Sep 9, 2026",
      amount: 1980,
      method: "Bank transfer",
      status: "Failed",
      settlementDate: "Returned",
      commission: 349.41,
      processingFee: 0,
      grossAmount: 2329.41
    }
  ],
  invoices: [
    { id: "INV-2026-012", period: "December 2026", netAmount: 1520, grossAmount: 1788.24, commission: 268.24, issuedDate: "2026-12-01", status: "Pending" },
    { id: "INV-2026-011", period: "November 2026", netAmount: 2490, grossAmount: 2929.41, commission: 439.41, issuedDate: "2026-11-01", status: "Paid" },
    { id: "INV-2026-010", period: "October 2026", netAmount: 2680, grossAmount: 3152.94, commission: 472.94, issuedDate: "2026-10-01", status: "Paid" },
    { id: "INV-2026-009", period: "September 2026", netAmount: 2150, grossAmount: 2529.41, commission: 379.41, issuedDate: "2026-09-01", status: "Paid" },
    { id: "INV-2026-008", period: "August 2026", netAmount: 2240, grossAmount: 2635.29, commission: 395.29, issuedDate: "2026-08-01", status: "Paid" },
    { id: "INV-2026-007", period: "July 2026", netAmount: 1900, grossAmount: 2235.29, commission: 335.29, issuedDate: "2026-07-01", status: "Paid" }
  ],
  paymentMethods: [
    {
      id: "pm-1",
      type: "Stripe Connect",
      label: "Stripe Connect",
      details: "\u2022\u2022\u2022\u2022 4182 \xB7 USD \xB7 verified",
      primary: true,
      verified: true,
      schedule: "Monthly \xB7 15th",
      status: "Active"
    },
    {
      id: "pm-2",
      type: "Bank transfer",
      label: "Chase Business \xB7 \u2022\u20227710",
      details: "ACH \xB7 3\u20135 business days",
      primary: false,
      verified: true,
      schedule: "Backup only",
      status: "Backup",
      eta: "3\u20135 business days"
    }
  ],
  team: [
    {
      id: "tm-1",
      name: "Kenji Watanabe",
      initials: "KW",
      email: "kenji@neuralworks.ai",
      role: "Organization Owner",
      status: "Active",
      lastActive: "Dec 10, 2026, 08:12 AM"
    },
    {
      id: "tm-2",
      name: "Ada Nwosu",
      initials: "AN",
      email: "ada@neuralworks.ai",
      role: "Developer",
      status: "Active",
      lastActive: "Dec 10, 2026, 07:12 AM"
    },
    {
      id: "tm-3",
      name: "Luis Ferreira",
      initials: "LF",
      email: "luis@neuralworks.ai",
      role: "Technical Support",
      status: "Active",
      lastActive: "Dec 9, 2026, 04:12 PM"
    },
    {
      id: "tm-4",
      name: "Mira Shah",
      initials: "MS",
      email: "mira@neuralworks.ai",
      role: "Finance",
      status: "Active",
      lastActive: "Dec 8, 2026, 11:12 AM"
    },
    {
      id: "tm-5",
      name: "Owen Blake",
      initials: "OB",
      email: "owen@neuralworks.ai",
      role: "Read-only Auditor",
      status: "Invited",
      lastActive: "Invitation pending"
    }
  ],
  apiKeys: [
    {
      id: "key-1",
      name: "Production \u2014 Claude Business Assistant",
      prefix: "bai_live_8f21",
      masked: "bai_live_8f21\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022",
      environment: "production",
      scopes: ["tasks:read", "tasks:write", "agents:read"],
      created: "Oct 26, 2026",
      lastUsed: "Dec 10, 2026, 09:12 AM",
      status: "Active",
      requests24h: 142680
    },
    {
      id: "key-2",
      name: "Sandbox \u2014 Qwen Business Agent",
      prefix: "bai_test_3c74",
      masked: "bai_test_3c74\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022",
      environment: "sandbox",
      scopes: ["tasks:read"],
      created: "Nov 20, 2026",
      lastUsed: "Dec 6, 2026, 12:12 PM",
      status: "Active",
      requests24h: 41526
    },
    {
      id: "key-3",
      name: "Legacy MCP bridge",
      prefix: "bai_live_1a90",
      masked: "bai_live_1a90\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022",
      environment: "production",
      scopes: ["tasks:read", "mcp:invoke"],
      created: "Jun 3, 2026",
      lastUsed: "Oct 11, 2026, 10:12 AM",
      status: "Revoked",
      requests24h: 0
    }
  ],
  tickets: [
    {
      id: "TCK-318",
      title: "MCP endpoint returns 502 during document extraction",
      agentName: "Gemini Document Analyst",
      priority: "High",
      column: "New",
      updatedAt: "Dec 9, 2026, 11:12 AM",
      client: "Morgan Technologies",
      description: "Intermittent 502 gateway errors observed when extracting tables from PDFs exceeding 40 pages.",
      messages: [
        {
          sender: "Alex Morgan",
          role: "Client",
          body: "We hit three 502 responses in a row on our quarterly filing bundle (46 pages). Retrying after 10 minutes succeeded.",
          timestamp: "Dec 9, 2026, 11:12 AM"
        }
      ]
    },
    {
      id: "TCK-317",
      title: "Invoice amounts missing from the monthly summary",
      agentName: "Claude Business Assistant",
      priority: "Medium",
      column: "In Progress",
      updatedAt: "Dec 7, 2026, 09:12 AM",
      client: "Northwind Capital",
      description: "Sub-totals for multi-currency invoices in GBP are omitted from the consolidated PDF summary table.",
      messages: [
        {
          sender: "Sarah Lin",
          role: "Client",
          body: "USD and EUR rows appear normally, but GBP rows render blank in the executive summary section.",
          timestamp: "Dec 7, 2026, 09:12 AM"
        },
        {
          sender: "Ada Nwosu",
          role: "Provider",
          body: "Reproduced locally \u2014 currency formatter skipped ISO code GBP on the fallback branch. Patch deploying today.",
          timestamp: "Dec 8, 2026, 02:05 PM"
        }
      ]
    },
    {
      id: "TCK-315",
      title: "Need read access to a second PostgreSQL schema",
      agentName: "Claude Business Assistant",
      priority: "Low",
      column: "Resolved",
      updatedAt: "Dec 1, 2026, 02:12 PM",
      client: "Alder Logistics",
      description: "Requesting scoped read permission for the analytics_warehouse schema in private connector config.",
      messages: [
        {
          sender: "David Park",
          role: "Client",
          body: "Could we add analytics_warehouse alongside public for our scheduled reconciliation task?",
          timestamp: "Nov 30, 2026, 04:10 PM"
        },
        {
          sender: "Kenji Watanabe",
          role: "Provider",
          body: "Scope added and verified against read-only DB role. Closing out this ticket.",
          timestamp: "Dec 1, 2026, 02:12 PM"
        }
      ]
    }
  ],
  notifications: [
    {
      id: "notif-1",
      title: "Performance review available",
      body: "Q4 efficiency evaluation is published for Claude Business Assistant.",
      timestamp: "DEC 8, 2026, 12:12 PM",
      read: false,
      href: "/agent/performance"
    },
    {
      id: "notif-2",
      title: "New assigned task",
      body: "Morgan Technologies assigned TSK-4821 to your agent.",
      timestamp: "DEC 10, 2026, 08:12 AM",
      read: false,
      href: "/agent/tasks"
    },
    {
      id: "notif-3",
      title: "Contract pending signature",
      body: "AI Agent Service Agreement v4.2 requires signature.",
      timestamp: "DEC 9, 2026, 09:12 AM",
      read: false,
      href: "/agent/settings"
    }
  ],
  settings: {
    organizationName: "NeuralWorks AI",
    primaryContact: "Kenji Watanabe",
    businessEmail: "kenji@neuralworks.ai",
    website: "https://neuralworks.ai",
    country: "United States",
    organizationType: "Private AI model provider",
    payoutSchedule: "Monthly \xB7 15th",
    enforceTwoFactor: true,
    ssoEnabled: false,
    ipAllowlistEnabled: true,
    ipAllowlist: ["34.212.0.0/16", "52.18.44.0/24"],
    webhookUrl: "https://api.neuralworks.ai/webhooks/bai",
    notifyApprovals: true,
    notifyTasks: true,
    notifyPayouts: true,
    notifyFailures: true,
    billingEntity: "NeuralWorks AI Ltd.",
    billingEmail: "finance@neuralworks.ai",
    taxId: "US-92-4481209",
    billingAddress: "88 Mission St, San Francisco, CA",
    maxTokensPerTask: 16e3,
    maxConcurrentExecutions: 24,
    monthlyBudgetCap: 3e6
  },
  auditLogs: [
    {
      id: "aud-1",
      event: "Signed in \xB7 San Francisco",
      actor: "kenji@neuralworks.ai",
      ip: "198.51.100.24",
      timestamp: "Dec 10, 2026, 09:20 AM",
      severity: "info"
    },
    {
      id: "aud-2",
      event: "MCP tool call \xB7 ledger.read",
      actor: "nw_live_8f3a",
      ip: "34.212.14.8",
      timestamp: "Dec 10, 2026, 09:18 AM",
      severity: "info"
    },
    {
      id: "aud-3",
      event: "API key created",
      actor: "ada@neuralworks.ai",
      ip: "198.51.100.88",
      timestamp: "Dec 9, 2026, 05:40 PM",
      severity: "info"
    },
    {
      id: "aud-4",
      event: "Failed sign-in attempt",
      actor: "unknown@external",
      ip: "203.0.113.19",
      timestamp: "Dec 8, 2026, 02:11 AM",
      severity: "warning"
    }
  ],
  sessionUser: {
    name: "Kenji Watanabe",
    initials: "KW",
    roleLabel: "Agent \xB7 Demo Session",
    email: "kenji@neuralworks.ai"
  }
});
export {
  ANALYTICS_REVENUE_SERIES,
  CLIENT_FEEDBACK_LIST,
  CLIENT_SATISFACTION_SERIES,
  EXECUTION_VOLUME_SERIES,
  MODEL_TOKEN_USAGE,
  PERFORMANCE_BY_CATEGORY,
  PERFORMANCE_TREND_SERIES,
  RATING_PARAMETERS,
  REVENUE_PAYOUTS_SERIES,
  SUBMISSION_READINESS_CHECKS,
  TOKEN_CONSUMPTION_SERIES,
  TOKEN_USAGE_MONTHLY_MILLIONS,
  createInitialWorkspaceState
};
