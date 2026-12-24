"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { notifyError } from "@/lib/toast";
import {
  Check,
  FileText,
  RefreshCw,
  Sparkles,
  Zap,
} from "lucide-react";

const TASK_TEMPLATES = {
  "Invoice reconciliation":
    "Review all unpaid invoices from the last 30 days, identify overdue customers, calculate outstanding balances, and prepare a financial summary.",
  "Pipeline hygiene":
    "Audit Q3 pipeline hygiene: flag stale deals, missing next steps and duplicate accounts, then draft owner follow-ups.",
  "Expense categorisation":
    "Categorise every expense from the prior month and post a summary to the finance workspace.",
  "Contract review":
    "Extract termination and liability clauses from vendor contracts in Google Drive and flag non-standard caps.",
};

const DATA_SOURCES = [
  {
    id: "src-qb",
    label: "QuickBooks",
    sub: "OAuth 2.0 · continuous access",
    scopes: "READ INVOICES · READ CUSTOMERS",
    isFile: false,
  },
  {
    id: "src-hs",
    label: "HubSpot",
    sub: "OAuth 2.0 · continuous access",
    scopes: "READ DEALS · WRITE NOTES",
    isFile: false,
  },
  {
    id: "src-gd",
    label: "Google Drive",
    sub: "OAuth 2.0 · one-time access",
    scopes: "LIST FILES · DOWNLOAD",
    isFile: false,
  },
  {
    id: "src-f1",
    label: "unpaid-invoices-nov.xlsx",
    sub: "Uploaded file · 1.8 MB · scan clean",
    scopes: "",
    isFile: true,
  },
  {
    id: "src-f2",
    label: "vendor-contracts-2026.pdf",
    sub: "Uploaded file · 6.4 MB · scan clean",
    scopes: "",
    isFile: true,
  },
];

const formatNumber = (value: number) =>
  new Intl.NumberFormat("en-US").format(value);

type RecommendedAgent = {
  id: string;
  name: string;
  pricing: { pricePerTask: number | null };
};

export default function NewTaskDesign() {
  const router = useRouter();
  const [description, setDescription] = useState("");
  const [selectedSources, setSelectedSources] = useState(["src-qb"]);
  const [duration, setDuration] = useState<"one-time" | "ongoing">("one-time");
  const [environment, setEnvironment] = useState("Private");
  const [agents, setAgents] = useState<RecommendedAgent[]>([]);
  const [agentsLoading, setAgentsLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [scheduleFrequency, setScheduleFrequency] = useState("Weekly");
  const [timeZone, setTimeZone] = useState("Asia/Kolkata");
  const [startDate, setStartDate] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  });
  const [endDate, setEndDate] = useState("");
  const [tokenBudget, setTokenBudget] = useState("10000");
  const [maximumRecurringBudget, setMaximumRecurringBudget] = useState("");

  const estimatedTokens = Math.max(0, Math.ceil(description.trim().length / 4));
  const agentPrices = agents
    .map((agent) => agent.pricing.pricePerTask)
    .filter((price): price is number => typeof price === "number" && Number.isFinite(price));
  const estimatedCostMin = agentPrices.length ? Math.min(...agentPrices) : null;
  const estimatedCostMax = agentPrices.length ? Math.max(...agentPrices) : null;

  useEffect(() => {
    let active = true;

    fetch("/api/client/agents/recommended", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Unable to load approved agents.");
        return data;
      })
      .then((data) => {
        if (active) setAgents(Array.isArray(data.agents) ? data.agents : []);
      })
      .catch((error) => {
        if (active) notifyError(error instanceof Error ? error.message : "Unable to load approved agents.");
      })
      .finally(() => {
        if (active) setAgentsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async () => {
    if (submitting) return;

    if (description.trim().length < 10) {
      notifyError("Please enter a task description of at least 10 characters.");
      return;
    }

    if (duration === "ongoing") {
      if (!startDate || (endDate && endDate < startDate)) {
        notifyError("Please select valid start and end dates.");
        return;
      }
      if (!Number.isSafeInteger(Number(tokenBudget)) || Number(tokenBudget) < 1) {
        notifyError("Enter a valid token budget per execution.");
        return;
      }
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/client/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description: description.trim(),
          sources: selectedSources,
          duration,
          ...(duration === "ongoing"
            ? {
                recurringSchedule: {
                  frequency: scheduleFrequency,
                  timeZone,
                  startDate,
                  endDate: endDate || null,
                  tokenBudgetPerExecution: Number(tokenBudget),
                  maximumRecurringBudget,
                },
              }
            : {}),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Unable to create task.");
      }

      router.push(`/client/agents/recommended?taskId=${encodeURIComponent(data.task.id)}`);
    } catch (error) {
      notifyError(error instanceof Error ? error.message : "Unable to create task.");
      setSubmitting(false);
    }
  };

  const toggleSource = (id: string) => {
    setSelectedSources((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#717a8e]">
          New AI Task
        </p>
        <h1 className="mt-1 text-[27px] font-semibold leading-[1.25] tracking-[-0.02em] text-[#161822]">
          What would you like AI to do for your business?
        </h1>
        <p className="mt-1 text-[13.5px] text-[#717a8e]">
          Describe your task in plain language. BAI will analyse your
          requirements and dispatch the selected AI agent.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_310px]">
        <div className="flex min-w-0 flex-col gap-5">
          {/* A. Task description */}
          <section className="rounded-xl border border-[#e9ebf1] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:p-6">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-[14.5px] font-semibold text-[#161822]">
                  A. Task description
                </h2>
                <p className="mt-0.5 text-[12.5px] text-[#717a8e]">
                  Plain language works best — include the outcome you need
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDescription("")}
                className="cursor-pointer text-[12.5px] font-medium text-[#161822] hover:text-[#645cff]"
              >
                Clear
              </button>
            </div>

            {/* <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="assigned-agent"
                  className="mb-1 block text-[11.5px] font-medium text-[#4e5668]"
                >
                  Assigned AI agent
                </label>
                <select
                  id="assigned-agent"
                  value={selectedAgentId}
                  onChange={(event) => setSelectedAgentId(event.target.value)}
                  className="h-[38px] w-full rounded-lg border border-[#e9ebf1] bg-white px-3 text-[12.5px] text-[#161822] focus:border-[#645cff] focus:outline-none"
                >
                  {AGENTS.map((agent) => (
                    <option key={agent.id} value={agent.id}>
                      {agent.name} (${agent.price} / 1k tok)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="security-environment"
                  className="mb-1 block text-[11.5px] font-medium text-[#4e5668]"
                >
                  Security environment
                </label>
                <select
                  id="security-environment"
                  value={environment}
                  onChange={(event) => setEnvironment(event.target.value)}
                  className="h-[38px] w-full rounded-lg border border-[#e9ebf1] bg-white px-3 text-[12.5px] text-[#161822] focus:border-[#645cff] focus:outline-none"
                >
                  <option value="Private">Private Server (isolated)</option>
                  <option value="General">General Security pool</option>
                </select>
              </div>
            </div> */}

            <textarea
              rows={5}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Example: Review all unpaid invoices from the last 30 days, identify overdue customers, calculate outstanding balances, and prepare a financial summary."
              className="mt-3.5 w-full resize-y rounded-xl border border-[#e9ebf1] bg-white p-3.5 text-[13.5px] text-[#161822] placeholder:text-[#717a8e] focus:border-[#645cff] focus:outline-none focus:ring-2 focus:ring-[#645cff]/10"
            />

            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#717a8e]">
                Templates
              </span>
              {Object.entries(TASK_TEMPLATES).map(([name, template]) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setDescription(template)}
                  className="cursor-pointer rounded-full border border-[#e9ebf1] bg-white px-3 py-1 text-[12px] font-medium text-[#4e5668] hover:border-[#cfcaff] hover:bg-[#f8f7ff] hover:text-[#645cff]"
                >
                  {name}
                </button>
              ))}
            </div>

            {/* <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#f0f2f7] pt-3 text-[12px]">
              <span className="text-[#717a8e] tabular-nums">
                {description.length} characters · estimated{" "}
                {formatNumber(estimatedTokens)} tokens
              </span>
              <button
                type="button"
                className="shrink-0 font-medium text-[#645cff] hover:text-[#534be6]"
              >
                Save prompt
              </button>
            </div> */}
          </section>

          {/* B. Select data sources */}
          <section className="rounded-xl border border-[#e9ebf1] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:p-6">
            <h2 className="text-[14.5px] font-semibold text-[#161822]">
              B. Select data sources
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[#717a8e]">
              Only the sources you select are visible to the agent
            </p>

            <div className="mt-4 flex flex-col gap-2.5">
              {DATA_SOURCES.map((source) => {
                const checked = selectedSources.includes(source.id);

                return (
                  <button
                    key={source.id}
                    type="button"
                    onClick={() => toggleSource(source.id)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
                      checked
                        ? "border-[#8e88ff] bg-[#f5f4ff]"
                        : "border-[#e9ebf1] bg-white hover:border-[#e0e3eb]"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded border ${
                          checked
                            ? "border-[#645cff] bg-[#645cff] text-white"
                            : "border-[#e0e3eb] bg-white"
                        }`}
                      >
                        {checked && <Check size={12} strokeWidth={3} />}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[13px] font-semibold text-[#161822]">
                          {source.label}
                        </span>
                        <span className="block truncate text-[11.5px] text-[#717a8e]">
                          {source.sub}
                        </span>
                      </span>
                    </span>

                    {source.isFile ? (
                      <FileText
                        size={16}
                        className="shrink-0 text-[#717a8e]"
                      />
                    ) : (
                      <span className="hidden whitespace-nowrap text-[10.5px] font-medium uppercase tracking-wide text-[#717a8e] sm:inline">
                        {source.scopes}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* C. Task duration */}
          <section className="rounded-xl border border-[#e9ebf1] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:p-6">
            <h2 className="text-[14.5px] font-semibold text-[#161822]">
              C. Task duration
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[#717a8e]">
              One-time execution or an ongoing scheduled workflow
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setDuration("one-time")}
                className={`cursor-pointer rounded-xl border p-4 text-left transition-colors ${
                  duration === "one-time"
                    ? "border-[#8e88ff] bg-[#f5f4ff]"
                    : "border-[#e9ebf1] bg-white hover:border-[#e0e3eb]"
                }`}
              >
                <Zap
                  size={16}
                  className={
                    duration === "one-time"
                      ? "text-[#645cff]"
                      : "text-[#717a8e]"
                  }
                />
                <p className="mt-2.5 text-[13.5px] font-semibold text-[#161822]">
                  One-time task
                </p>
                <p className="mt-0.5 text-[12px] text-[#717a8e]">
                  Execute this request once and deliver the final result.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setDuration("ongoing")}
                className={`cursor-pointer rounded-xl border p-4 text-left transition-colors ${
                  duration === "ongoing"
                    ? "border-[#8e88ff] bg-[#f5f4ff]"
                    : "border-[#e9ebf1] bg-white hover:border-[#e0e3eb]"
                }`}
              >
                <RefreshCw
                  size={16}
                  className={
                    duration === "ongoing"
                      ? "text-[#645cff]"
                      : "text-[#717a8e]"
                  }
                />
                <p className="mt-2.5 text-[13.5px] font-semibold text-[#161822]">
                  Ongoing task
                </p>
                <p className="mt-0.5 text-[12px] text-[#717a8e]">
                  Run this workflow repeatedly according to your schedule.
                </p>
              </button>
            </div>

            {duration === "ongoing" && (
              <div className="mt-4 space-y-4 rounded-xl border border-[#cfcaff] bg-[#f8f7ff] p-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="schedule-frequency" className="mb-1 block text-[11.5px] font-medium text-[#4e5668]">
                      Schedule
                    </label>
                    <select
                      id="schedule-frequency"
                      value={scheduleFrequency}
                      onChange={(event) => setScheduleFrequency(event.target.value)}
                      className="h-10 w-full rounded-lg border border-[#e9ebf1] bg-white px-3 text-[12.5px] text-[#161822]"
                    >
                      <option value="Daily">Daily</option>
                      <option value="Weekly">Weekly</option>
                      <option value="Monthly">Monthly</option>
                      <option value="Custom">Custom</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="task-time-zone" className="mb-1 block text-[11.5px] font-medium text-[#4e5668]">
                      Time zone
                    </label>
                    <select
                      id="task-time-zone"
                      value={timeZone}
                      onChange={(event) => setTimeZone(event.target.value)}
                      className="h-10 w-full rounded-lg border border-[#e9ebf1] bg-white px-3 text-[12.5px] text-[#161822]"
                    >
                      {((Intl as unknown as { supportedValuesOf?: (key: "timeZone") => string[] }).supportedValuesOf?.("timeZone") ?? ["Asia/Kolkata", "UTC"]).map((zone) => (
                        <option key={zone} value={zone}>{zone}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="task-start-date" className="mb-1 block text-[11.5px] font-medium text-[#4e5668]">
                      Start date
                    </label>
                    <input
                      id="task-start-date"
                      type="date"
                      min={startDate}
                      value={startDate}
                      onChange={(event) => {
                        setStartDate(event.target.value);
                        if (endDate && event.target.value > endDate) setEndDate("");
                      }}
                      className="h-10 w-full rounded-lg border border-[#e9ebf1] bg-white px-3 text-[12.5px] text-[#161822]"
                    />
                  </div>
                  <div>
                    <label htmlFor="task-end-date" className="mb-1 block text-[11.5px] font-medium text-[#4e5668]">
                      End date <span className="font-normal text-[#717a8e]">(optional)</span>
                    </label>
                    <input
                      id="task-end-date"
                      type="date"
                      min={startDate}
                      value={endDate}
                      onChange={(event) => setEndDate(event.target.value)}
                      className="h-10 w-full rounded-lg border border-[#e9ebf1] bg-white px-3 text-[12.5px] text-[#161822]"
                    />
                  </div>
                  <div>
                    <label htmlFor="task-token-budget" className="mb-1 block text-[11.5px] font-medium text-[#4e5668]">
                      Token budget per execution
                    </label>
                    <input
                      id="task-token-budget"
                      type="number"
                      min="1"
                      step="1"
                      value={tokenBudget}
                      onChange={(event) => setTokenBudget(event.target.value)}
                      className="h-10 w-full rounded-lg border border-[#e9ebf1] bg-white px-3 text-[12.5px] text-[#161822]"
                      placeholder="10000"
                    />
                  </div>
                  <div>
                    <label htmlFor="maximum-recurring-budget" className="mb-1 block text-[11.5px] font-medium text-[#4e5668]">
                      Maximum recurring budget
                    </label>
                    <input
                      id="maximum-recurring-budget"
                      type="text"
                      value={maximumRecurringBudget}
                      onChange={(event) => setMaximumRecurringBudget(event.target.value)}
                      className="h-10 w-full rounded-lg border border-[#e9ebf1] bg-white px-3 text-[12.5px] text-[#161822]"
                      placeholder="$240 / month"
                      maxLength={100}
                    />
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Right rail */}
        <div className="flex flex-col gap-5">
          <section className="rounded-xl border border-[#e9ebf1] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
            <h2 className="text-[14.5px] font-semibold text-[#161822]">
              D. Ready to match
            </h2>
            <p className="mt-0.5 text-[12px] text-[#717a8e]">
              Review available approved agents and estimated task pricing
            </p>

            <dl className="mt-4 space-y-2.5 border-t border-[#f0f2f7] pt-4 text-[12.5px]">
              <div className="flex justify-between gap-2">
                <dt className="text-[#717a8e]">Agent</dt>
                <dd className="truncate font-semibold text-[#161822]">
                  {agentsLoading
                    ? "Loading approved agents…"
                    : `${agents.length} approved agent${agents.length === 1 ? "" : "s"} available`}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#717a8e]">Task type</dt>
                <dd className="font-semibold text-[#161822]">
                  {duration === "one-time" ? "One Time" : "Ongoing"}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#717a8e]">Environment</dt>
                <dd className="font-semibold text-[#161822]">
                  {environment}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#717a8e]">Sources</dt>
                <dd className="font-semibold tabular-nums text-[#161822]">
                  {selectedSources.length}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#717a8e]">Est. tokens</dt>
                <dd className="font-semibold tabular-nums text-[#161822]">
                  {formatNumber(estimatedTokens)} approx.
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#717a8e]">Est. AI cost</dt>
                <dd className="font-semibold tabular-nums text-[#161822]">
                  {estimatedCostMin === null
                    ? "Not available"
                    : estimatedCostMin === estimatedCostMax
                      ? `$${estimatedCostMin.toFixed(2)} / task`
                      : `$${estimatedCostMin.toFixed(2)} – $${estimatedCostMax!.toFixed(2)} / task`}
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting || agentsLoading}
              className="mt-4 inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#645cff] text-[13px] font-semibold text-white hover:bg-[#534be6] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Sparkles size={16} />
              {submitting
                ? "Analysing your task…"
                : duration === "ongoing"
                  ? "Start & schedule task"
                  : "Start AI task"}
            </button>

            <p className="mt-2.5 text-center text-[11px] leading-snug text-[#717a8e]">
              Estimates are indicative, not guaranteed consumption or
              completion time.
            </p>
          </section>

          <section className="rounded-xl border border-[#e9ebf1] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
            <h2 className="text-[14.5px] font-semibold text-[#161822]">
              What happens next
            </h2>
            <ol className="mt-3.5 space-y-2.5 text-[12.5px] text-[#4e5668]">
              {[
                "Compare compatible agents",
                "Choose your security environment",
                "Review pricing and agreements",
                "Pay and start execution",
              ].map((step, index) => (
                <li key={step} className="flex items-center gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#f1f2f9] text-[11px] font-semibold tabular-nums text-[#717a8e]">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}
