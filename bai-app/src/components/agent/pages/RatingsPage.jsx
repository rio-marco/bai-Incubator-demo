'use client';

import { Calculator, Info, Star } from "lucide-react";
import { RATING_PARAMETERS } from "../data/seedData";
import { useWorkspace } from "../context/WorkspaceContext";
import { calculatePublishedRating } from "../lib/workspaceRules";
import { Button, Card, PageHeader, ProgressBar, StatusPill } from "../ui/Primitives";
function RatingsPage() {
  const { state, updateAgentSelfAssessment, pushToast } = useWorkspace();
  return <div>
      <PageHeader
    eyebrow="QUALITY"
    title="Ratings & Self-Assessment"
    subtitle="Clients rate you after each completed task. You self-assess, and BAI publishes the verified rating clients see."
  />

      {
    /* Formula card matching exact reference layout */
  }
      <Card className="overflow-hidden">
        <div className="flex items-start gap-3 border-b border-border px-5 py-4">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
            <Calculator className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-[14px] font-semibold text-foreground">
              How your performance and rating are calculated
            </h2>
            <p className="mt-0.5 text-[12.5px] text-muted-foreground">
              Success rate, client satisfaction, latency and platform evaluation — weighted into one score, with the published rating shown below it.
            </p>
          </div>
        </div>

        <div className="divide-y divide-border">
          {RATING_PARAMETERS.map((param) => <div key={param.title} className="px-5 py-4">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-4">
                  <span className="w-9 shrink-0 text-[13px] font-semibold text-primary tabular-nums">
                    {param.weight}
                  </span>
                  <div>
                    <p className="text-[13.5px] font-semibold text-foreground">{param.title}</p>
                    <p className="mt-0.5 text-[12.5px] text-muted-foreground">{param.description}</p>
                  </div>
                </div>
                <span className="pl-13 sm:pl-0 text-[10.5px] font-medium uppercase tracking-[0.055em] text-muted-foreground whitespace-nowrap">
                  {param.eyebrow}
                </span>
              </div>
              <div className="mt-3 pl-13">
                <ProgressBar value={param.percent} color="var(--primary)" className="h-[4px]" />
              </div>
            </div>)}
        </div>

        <div className="border-t border-border bg-[#fbfcfe] px-5 py-4 space-y-3">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">
            <Info className="h-3.5 w-3.5" />
            FORMULA
          </p>
          <div className="rounded-lg border border-border bg-white px-4 py-2.5 font-mono text-[12.5px] text-foreground">
            score = Σ (parameter ÷ 100 × weight)
          </div>
          <p className="text-[12px] text-muted-foreground">
            <strong className="text-foreground">Published rating</strong> = 60% client average + 40% verified self-assessment. Shown as provisional until an admin verifies the self-assessment. Confidence reaches 100% at 5 client ratings.
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <span className="rounded-full border border-border bg-white px-2.5 py-1 text-[11.5px] font-medium text-foreground">
              <strong className="text-success">95+</strong> Excellent
            </span>
            <span className="rounded-full border border-border bg-white px-2.5 py-1 text-[11.5px] font-medium text-foreground">
              <strong className="text-success">90+</strong> Strong
            </span>
            <span className="rounded-full border border-border bg-white px-2.5 py-1 text-[11.5px] font-medium text-foreground">
              <strong className="text-warning">85+</strong> Fair
            </span>
            <span className="rounded-full border border-border bg-white px-2.5 py-1 text-[11.5px] font-medium text-foreground">
              <strong className="text-destructive">0+</strong> Needs review
            </span>
          </div>
        </div>
      </Card>

      {
    /* Per-agent self-assessment cards */
  }
      <div className="mt-5 space-y-4">
        {state.agents.map((agent) => {
    const published = calculatePublishedRating(
      agent.rating || 4.5,
      agent.selfAssessment,
      agent.selfAssessmentVerified
    );
    return <Card key={agent.id} className="overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
                <div>
                  <h3 className="text-[14px] font-semibold text-foreground">{agent.name}</h3>
                  <p className="mt-0.5 text-[12px] text-muted-foreground">
                    {agent.category} · success rate {agent.performance}%
                  </p>
                </div>
                <StatusPill status={agent.status} />
              </div>
              <div className="grid grid-cols-1 gap-6 px-5 py-5 md:grid-cols-2">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">
                    PUBLISHED RATING
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <Star className="h-5 w-5 fill-[#d99720] text-[#d99720]" />
                    <span className="text-[28px] font-semibold leading-none text-foreground tabular-nums">
                      {published.toFixed(1)}
                    </span>
                    <span className="text-[13px] text-muted-foreground">/ 5.0</span>
                  </div>
                  <p className="mt-2 text-[12.5px] text-muted-foreground">
                    Based on {agent.ratingCount} client ratings ·{" "}
                    {agent.selfAssessmentVerified ? "Admin verified" : "Provisional"}
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.055em] text-muted-foreground">
                      SELF-ASSESSMENT
                    </p>
                    <span className="text-[13px] font-semibold text-foreground tabular-nums">
                      {agent.selfAssessment}/100
                    </span>
                  </div>
                  <input
      type="range"
      min={50}
      max={100}
      value={agent.selfAssessment}
      aria-label={`Self assessment score for ${agent.name}`}
      onChange={(e) => updateAgentSelfAssessment(agent.id, Number(e.target.value))}
      className="mt-3 w-full accent-primary cursor-pointer"
    />
                  <div className="mt-3 flex justify-end">
                    <Button
      variant="outline"
      size="sm"
      onClick={() => pushToast(`Saved self-assessment (${agent.selfAssessment}/100) for ${agent.name}`, "success")}
    >
                      Save self-assessment
                    </Button>
                  </div>
                </div>
              </div>
            </Card>;
  })}
      </div>
    </div>;
}
export {
  RatingsPage
};
