import { createFileRoute } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useState } from "react";

import { Degraded, EmptyState, PageHeader, Panel } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { analyzeDecision } from "@/lib/ai.functions";
import { useStore } from "@/lib/store";
import type { Decision } from "@/lib/types";

export const Route = createFileRoute("/app/decide")({
  head: () => ({
    meta: [
      { title: "Decide — ActionOS" },
      {
        name: "description",
        content:
          "Bring a hard decision. ActionOS structures it around impact, effort, risk and reversibility — then recommends the next action.",
      },
      { property: "og:title", content: "Decide — ActionOS" },
      { property: "og:description", content: "Structured decisions with honest uncertainty." },
    ],
  }),
  component: Decide,
});

const EXAMPLES = [
  "I have three courses. Which one should I complete?",
  "I have 5 project ideas. Which should I build?",
  "I have 10 things I could do today.",
  "I have an exam in 10 days. What should I prioritize?",
];

function Decide() {
  const { state, addDecision } = useStore();
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [latest, setLatest] = useState<Decision | null>(null);

  async function run() {
    if (question.trim().length < 5) return;
    setLoading(true);
    setNotice(null);
    try {
      const res = await analyzeDecision({
        data: {
          question,
          objective: state.objective,
          constraints: state.constraints.join(", "),
        },
      });
      if (res.decision) {
        setLatest(res.decision);
        addDecision(res.decision);
        setQuestion("");
      } else {
        setNotice(res.message ?? "AI was unavailable — try again shortly.");
      }
    } catch {
      setNotice("Couldn't analyse that right now.");
    } finally {
      setLoading(false);
    }
  }

  const shown = latest ?? state.decisions[0] ?? null;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Decide"
        title="Bring the decision you keep postponing."
        description="ActionOS structures it around your goal, constraints, impact, effort, risk and reversibility. It won't pretend to know the objectively correct answer — you stay in control."
      />

      <Panel>
        <Textarea
          rows={3}
          value={question}
          placeholder="I have 5 project ideas. Which should I build?"
          onChange={(e) => setQuestion(e.target.value)}
          className="resize-none border-border-strong bg-surface text-base"
        />
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button
            className="bg-signal text-signal-foreground hover:opacity-90"
            disabled={loading || question.trim().length < 5}
            onClick={() => void run()}
          >
            {loading ? <Loader2 className="mr-1.5 size-4 animate-spin" /> : null}
            Structure this decision
          </Button>
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              onClick={() => setQuestion(ex)}
              className="rounded-md border border-border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground"
            >
              {ex}
            </button>
          ))}
        </div>
      </Panel>

      <Degraded message={notice} />

      {shown ? (
        <div className="animate-rise space-y-4">
          <Panel label="Decision">
            <p className="text-base">{shown.question}</p>
          </Panel>

          <Panel label="Options">
            <ul className="space-y-4">
              {shown.options.map((o) => (
                <li key={o.name} className="border-b border-border pb-4 last:border-0 last:pb-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-sm font-medium">{o.name}</p>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {o.reversible ? "reversible" : "hard to reverse"}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-muted-foreground">{o.note}</p>
                  <div className="mt-3 grid gap-2 sm:grid-cols-3">
                    {(
                      [
                        ["Impact", o.impact],
                        ["Effort", o.effort],
                        ["Risk", o.risk],
                      ] as const
                    ).map(([label, val]) => (
                      <div key={label}>
                        <div className="flex justify-between font-mono text-[11px] text-muted-foreground">
                          <span>{label}</span>
                          <span>{val}/10</span>
                        </div>
                        <div className="mt-1 h-1 rounded-full bg-muted">
                          <div
                            className={`h-1 rounded-full ${label === "Impact" ? "bg-signal" : "bg-muted-foreground"}`}
                            style={{ width: `${val * 10}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel className="border-signal/30 bg-signal/5" label="Recommended next action">
            <p className="text-lg font-medium">{shown.recommendation}</p>
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
              {shown.reasoning.map((r) => (
                <li key={r} className="flex gap-2">
                  <span className="text-signal">—</span>
                  <span>{r}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 border-t border-border pt-4">
              <div className="flex items-center gap-3">
                <span className="label-xs">Confidence</span>
                <div className="h-1 w-24 rounded-full bg-muted">
                  <div
                    className="h-1 rounded-full bg-signal"
                    style={{ width: `${shown.confidence}%` }}
                  />
                </div>
                <span className="font-mono text-xs">{shown.confidence}%</span>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                <span className="text-foreground">What could change this: </span>
                {shown.uncertainty}
              </p>
            </div>
          </Panel>
        </div>
      ) : (
        <EmptyState
          line="No decisions logged yet."
          hint="Every stuck week has one unmade decision inside it. Name yours above."
        />
      )}

      {state.decisions.length > 1 ? (
        <Panel label="Decision history">
          <ul className="space-y-2.5 text-sm">
            {state.decisions.slice(1).map((d) => (
              <li key={d.id} className="flex flex-wrap justify-between gap-2">
                <span className="min-w-0 flex-1">{d.question}</span>
                <span className="font-mono text-xs text-muted-foreground">{d.createdAt}</span>
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}
    </div>
  );
}
