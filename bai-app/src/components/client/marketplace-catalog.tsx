"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  ChevronDown,
  CircleDollarSign,
  Clock,
  ListFilter,
  Search,
  Server,
  ShieldCheck,
} from "lucide-react";

type Category =
  | "Business Analysis"
  | "Workflow Automation"
  | "Structured Data"
  | "Document Analysis"
  | "Financial Reporting";

type Environment = "General security" | "Private server";

type AgentListing = {
  id: string;
  initials: string;
  color: string;
  name: string;
  provider: string;
  category: Category;
  environments: Environment[];
  description: string;
  integrations: string[];
  compat: number;
  perf: number;
  effic: number;
  price: number;
  priceLabel: string;
  time: string;
  minutes: number;
  tokens: string;
  evaluated: string;
};

const agents: AgentListing[] = [
  {
    id: "claude-business-assistant",
    initials: "AN",
    color: "#e1785c",
    name: "Claude Business Assistant",
    provider: "NeuralWorks AI · Business Analysis",
    category: "Business Analysis",
    environments: ["General security", "Private server"],
    description:
      "Financial analysis, reporting and document reasoning over connected business systems. Strong at multi-source reconciliation and narrative summaries.",
    integrations: ["QuickBooks", "HubSpot"],
    compat: 98,
    perf: 96,
    effic: 92,
    price: 1.8,
    priceLabel: "$1.80",
    time: "~45 min",
    minutes: 45,
    tokens: "12,500 tok",
    evaluated: "Dec 6, 2026",
  },
  {
    id: "gpt-operations-agent",
    initials: "OP",
    color: "#00a380",
    name: "GPT Operations Agent",
    provider: "OpenAI Partner Network · Workflow Automation",
    category: "Workflow Automation",
    environments: ["General security", "Private server"],
    description:
      "Executes multi-step operational workflows across CRM, project management and communication tools with human-in-the-loop checkpoints.",
    integrations: ["HubSpot", "Jira"],
    compat: 95,
    perf: 94,
    effic: 90,
    price: 2.1,
    priceLabel: "$2.10",
    time: "~40 min",
    minutes: 40,
    tokens: "15,000 tok",
    evaluated: "Dec 4, 2026",
  },
  {
    id: "qwen-business-agent",
    initials: "AL",
    color: "#6b59f0",
    name: "Qwen Business Agent",
    provider: "Alibaba Cloud · Structured Data",
    category: "Structured Data",
    environments: ["General security", "Private server"],
    description:
      "Structured data processing and reconciliation at low cost per token. Optimised for tabular extraction, classification and validation.",
    integrations: ["Google Drive", "PostgreSQL"],
    compat: 91,
    perf: 90,
    effic: 94,
    price: 1.4,
    priceLabel: "$1.40",
    time: "~55 min",
    minutes: 55,
    tokens: "11,000 tok",
    evaluated: "Dec 1, 2026",
  },
  {
    id: "deepseek-data-processor",
    initials: "DE",
    color: "#4269f8",
    name: "DeepSeek Data Processor",
    provider: "DeepSeek Labs · Structured Data",
    category: "Structured Data",
    environments: ["General security"],
    description:
      "High-volume batch processing for large CSV and spreadsheet workloads. Lowest cost per thousand tokens in the marketplace.",
    integrations: ["Google Drive", "Dropbox"],
    compat: 88,
    perf: 87,
    effic: 97,
    price: 0.95,
    priceLabel: "$0.95",
    time: "~62 min",
    minutes: 62,
    tokens: "9,000 tok",
    evaluated: "Nov 28, 2026",
  },
  {
    id: "gemini-document-analyst",
    initials: "GO",
    color: "#2c84ef",
    name: "Gemini Document Analyst",
    provider: "Google Cloud Partners · Document Analysis",
    category: "Document Analysis",
    environments: ["General security", "Private server"],
    description:
      "Long-context document review across contracts, PDFs and scanned records with citation-level source references.",
    integrations: ["Google Drive", "Google Workspace"],
    compat: 93,
    perf: 92,
    effic: 89,
    price: 1.65,
    priceLabel: "$1.65",
    time: "~38 min",
    minutes: 38,
    tokens: "13,500 tok",
    evaluated: "Dec 3, 2026",
  },
  {
    id: "neuralworks-forecast-agent",
    initials: "NE",
    color: "#00a5a3",
    name: "NeuralWorks Forecast Agent",
    provider: "NeuralWorks AI · Financial Reporting",
    category: "Financial Reporting",
    environments: ["Private server"],
    description:
      "Privately hosted forecasting agent built by NeuralWorks AI. Runs inside dedicated high-security environments only.",
    integrations: ["QuickBooks", "PostgreSQL"],
    compat: 96,
    perf: 94,
    effic: 91,
    price: 1.55,
    priceLabel: "$1.55",
    time: "~44 min",
    minutes: 44,
    tokens: "10,500 tok",
    evaluated: "Dec 7, 2026",
  },
];

const categories: Category[] = [
  "Business Analysis",
  "Workflow Automation",
  "Structured Data",
  "Document Analysis",
  "Financial Reporting",
];

const environments: Environment[] = ["General security", "Private server"];

type SortOption = "best" | "price" | "compat" | "fastest";

function scoreColor(score: number) {
  if (score >= 93) return "text-[#00a26c]";
  if (score <= 87) return "text-[#e09c37]";
  return "text-[#161821]";
}

function selectClass() {
  return "h-9 w-full shrink-0 appearance-none rounded-[10px] border border-[#e9ebf1] bg-white pl-4 pr-9 text-[12px] font-medium text-[#3f4756] outline-none transition focus:border-[#c9c4ff] lg:w-[170px]";
}

const selectChevron = (
  <ChevronDown
    size={14}
    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#707a8c]"
  />
);

export default function MarketplaceCatalog() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | Category>("all");
  const [environment, setEnvironment] = useState<"all" | Environment>("all");
  const [sort, setSort] = useState<SortOption>("best");
  const [compared, setCompared] = useState<Set<string>>(() => new Set());

  const filteredAgents = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    const matches = agents.filter((agent) => {
      if (category !== "all" && agent.category !== category) return false;
      if (
        environment !== "all" &&
        !agent.environments.includes(environment)
      ) {
        return false;
      }

      if (!normalizedQuery) return true;

      const searchable = [
        agent.name,
        agent.category,
        agent.provider,
        agent.description,
        ...agent.environments,
        ...agent.integrations,
      ]
        .join(" ")
        .toLowerCase();

      return searchable.includes(normalizedQuery);
    });

    if (sort === "price") {
      return [...matches].sort((a, b) => a.price - b.price);
    }

    if (sort === "compat") {
      return [...matches].sort((a, b) => b.compat - a.compat);
    }

    if (sort === "fastest") {
      return [...matches].sort((a, b) => a.minutes - b.minutes);
    }

    return matches;
  }, [query, category, environment, sort]);

  function toggleComparison(id: string) {
    setCompared((current) => {
      const next = new Set(current);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  return (
    <div>
      <section className="rounded-xl border border-[#e9ebf1] bg-white">
        <div className="flex flex-col gap-2 px-3 pb-2.5 pt-3 lg:flex-row lg:items-center">
          <div className="relative min-w-0 flex-1 lg:mr-0.5">
            <Search
              size={14}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#707a8c]"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by capability, agent name or integration..."
              aria-label="Search approved agents"
              className="h-9 w-full rounded-[10px] border border-[#e9ebf1] bg-[#f9fafc] pl-9 pr-3 text-[12px] text-[#161821] outline-none transition placeholder:text-[#8a93a3] focus:border-[#c9c4ff] focus:bg-white"
            />
          </div>

          <div className="relative">
            <select
              value={category}
              onChange={(event) =>
                setCategory(event.target.value as "all" | Category)
              }
              aria-label="Filter by category"
              className={selectClass()}
            >
              <option value="all">All categories</option>
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            {selectChevron}
          </div>

          <div className="relative">
            <select
              value={environment}
              onChange={(event) =>
                setEnvironment(event.target.value as "all" | Environment)
              }
              aria-label="Filter by environment"
              className={selectClass()}
            >
              <option value="all">Any environment</option>
              {environments.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            {selectChevron}
          </div>

          <div className="relative">
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as SortOption)}
              aria-label="Sort agents"
              className={selectClass()}
            >
              <option value="best">Best match</option>
              <option value="price">Lowest price</option>
              <option value="compat">Highest compatibility</option>
              <option value="fastest">Fastest execution</option>
            </select>
            {selectChevron}
          </div>
        </div>

        <div className="flex h-[39px] items-center gap-2 border-t border-[#e9ebf1] px-3 text-[11.5px] text-[#707a8c]">
          <ListFilter size={12} />
          {filteredAgents.length} of {agents.length} approved agents
        </div>
      </section>

      {filteredAgents.length > 0 ? (
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredAgents.map((agent) => (
            <article
              key={agent.id}
              className="rounded-xl border border-[#e9ebf1] bg-white p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] text-[11.5px] font-bold text-white"
                    style={{ backgroundColor: agent.color }}
                  >
                    {agent.initials}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-[13.5px] font-semibold leading-[18px] text-[#161821]">
                      {agent.name}
                    </h2>
                    <p className="mt-0.5 truncate text-[11px] leading-[15px] text-[#707a8c]">
                      {agent.provider}
                    </p>
                  </div>
                </div>
                <span className="inline-flex h-[23px] shrink-0 items-center gap-1.5 rounded-full border border-[#b8e5d6] bg-[#e6f6f1] px-2.5 text-[10.5px] font-medium leading-[13px] text-[#008a60]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#00a26c]" />
                  Approved
                </span>
              </div>

              <p className="mt-3 text-[12.5px] leading-[20px] text-[#707a8c]">
                {agent.description}
              </p>

              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                {agent.environments.map((item) => (
                  <span
                    key={item}
                    className="inline-flex h-[22px] items-center gap-1 rounded-full bg-[#f0f2f9] px-2.5 text-[10.5px] font-medium text-[#707a8c]"
                  >
                    {item === "General security" ? (
                      <ShieldCheck size={10} />
                    ) : (
                      <Server size={10} />
                    )}
                    {item}
                  </span>
                ))}
                {agent.integrations.map((item) => (
                  <span
                    key={item}
                    className="inline-flex h-[22px] items-center rounded-full border border-[#e9ebf1] bg-white px-2.5 text-[10.5px] font-medium text-[#707a8c]"
                  >
                    {item}
                  </span>
                ))}
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[#e9ebf1] pt-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase leading-[14px] text-[#707a8c]">
                    Compat.
                  </p>
                  <p
                    className={`mt-1 text-[14px] font-semibold leading-[18px] ${scoreColor(agent.compat)}`}
                  >
                    {agent.compat}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase leading-[14px] text-[#707a8c]">
                    Perf.
                  </p>
                  <p
                    className={`mt-1 text-[14px] font-semibold leading-[18px] ${scoreColor(agent.perf)}`}
                  >
                    {agent.perf}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase leading-[14px] text-[#707a8c]">
                    Effic.
                  </p>
                  <p
                    className={`mt-1 text-[14px] font-semibold leading-[18px] ${scoreColor(agent.effic)}`}
                  >
                    {agent.effic}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between text-[11.5px] leading-[16px] text-[#707a8c]">
                <span className="inline-flex items-center gap-1">
                  <CircleDollarSign size={12} />
                  {agent.priceLabel} / task
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock size={12} />
                  {agent.time}
                </span>
                <span>{agent.tokens}</span>
              </div>

              <label className="mt-3 flex w-fit cursor-pointer items-center gap-1.5 text-[11.5px] leading-[16px] text-[#707a8c]">
                <span className="relative flex h-3 w-3 items-center justify-center">
                  <input
                    type="checkbox"
                    checked={compared.has(agent.id)}
                    onChange={() => toggleComparison(agent.id)}
                    aria-label={`Add ${agent.name} to comparison`}
                    className="peer h-3 w-3 appearance-none rounded-[3px] border border-[#c5ccd8] bg-white checked:border-[#6059f9] checked:bg-[#6059f9]"
                  />
                  <Check
                    size={9}
                    strokeWidth={3}
                    className="pointer-events-none absolute hidden text-white peer-checked:block"
                  />
                </span>
                Add to comparison
              </label>

              <div className="mt-2 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  className="flex h-8 items-center justify-center rounded-[10px] border border-[#e1e4ec] bg-white text-[11.5px] font-semibold text-[#2b3340] transition hover:bg-[#fafbff]"
                >
                  Details
                </button>
                <Link
                  href="/client/new-task"
                  className="flex h-8 items-center justify-center rounded-[10px] bg-[#6059f9] text-[11.5px] font-semibold text-white transition hover:bg-[#554de6]"
                >
                  Use agent
                </Link>
              </div>

              <p className="mt-2 text-[11px] leading-[15px] text-[#707a8c]">
                Evaluated {agent.evaluated}
              </p>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-4 rounded-xl border border-[#e9ebf1] bg-white px-6 py-12 text-center">
          <p className="text-[13px] font-medium text-[#161821]">
            No approved agents match these filters.
          </p>
          <p className="mt-1 text-[12px] text-[#707a8c]">
            Try a different search, category or security environment.
          </p>
        </div>
      )}
    </div>
  );
}
