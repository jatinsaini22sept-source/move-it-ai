import { createFileRoute } from "@tanstack/react-router";
import { Loader2, Sparkles } from "lucide-react";
import { useState } from "react";

import { Degraded, EmptyState, PageHeader, Panel, Stat } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { weeklyStrategy } from "@/lib/ai.functions";
import { useDerived, useStore } from "@/lib/store";

export const Route = createFileRoute("/app/review")({
  head: () => ({
    meta: [
      { title: "Weekly review — ActionOS" },
      {
        name: "description",
        content:
          "What you planned, completed, shipped and got blocked by — plus next week's three priorities and what to stop doing.",
      },
      { property: "og:title", content: "Weekly review — ActionOS" },
      { property: "og:description", content: "Direct, supportive weekly intelligence." },
    ],
  }),
  component: Review,
});

function Review() {
  const { state } = useStore();
  const { done, blocked } = useDerived();
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [strategy, setStrategy] = useState<{
    moved: string;
    stop: string;
    priorities: { title: string; reason: string }[];
  } | null>(null);

  const shipped = state.evidence.map((e) => e.value);

  async function run() {
    setLoading(true);
    setNotice(null);
    try {
      const res = await weeklyStrategy({
        data: {
          objective: state.objective,
          planned: state.plannedThisWeek,
          completed: done.length,
          shipped: shipped.slice(0, 10),
          blockers: blocked.map((b) => b.blocker ?? b.title),
        },
      });
      if (res.strategy) setStrategy(res.strategy);
      else setNotice(res.message ?? "AI was unavailable — try again shortly.");
    } catch {
      setNotice("Couldn't generate next week's strategy right now.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Weekly intelligence"
        title="What actually moved you forward?"
        description="Not a scoreboard. A read on where your hours went and what to change next week."
        action={
          <Button
            className="bg-signal text-signal-foreground hover:opacity-90"
            onClick={() => void run()}
            disabled={loading}
          >
            {loading ? (
              <Loader2 className="mr-1.5 size-4 animate-spin" />
            ) : (
              <Sparkles className="mr-1.5 size-4" />
            )}
            Generate next week's strategy
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-4">
        <Panel>
          <Stat value={state.plannedThisWeek} label="Actions planned" />
        </Panel>
        <Panel>
          <Stat value={done.length} label="Actions completed" />
        </Panel>
        <Panel>
          <Stat value={state.evidence.length} label="Meaningful outputs" />
        </Panel>
        <Panel>
          <Stat value={blocked.length} label="Recurring blockers" />
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel label="What you shipped">
          {state.evidence.length ? (
            <ul className="space-y-2.5 text-sm">
              {state.evidence.slice(0, 6).map((e) => (
                <li key={e.id}>
                  <span className="block">{e.taskTitle}</span>
                  <span className="text-muted-foreground">{e.value}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">
              Nothing shipped yet this week. One small pushed artefact beats a week of reading.
            </p>
          )}
        </Panel>

        <Panel label="What blocked you">
          {blocked.length ? (
            <ul className="space-y-2.5 text-sm">
              {blocked.map((b) => (
                <li key={b.id}>
                  <span className="block">{b.title}</span>
                  <span className="text-muted-foreground">{b.blocker ?? "Not described"}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">Nothing logged as blocked this week.</p>
          )}
        </Panel>
      </div>

      <Degraded message={notice} />

      {strategy ? (
        <div className="animate-rise space-y-4">
          <Panel label="What actually moved you forward">
            <p className="text-base">{strategy.moved}</p>
          </Panel>
          {strategy.stop ? (
            <Panel label="What to stop doing">
              <p className="text-base">{strategy.stop}</p>
            </Panel>
          ) : null}
          <Panel className="border-signal/30 bg-signal/5" label="Next week — 3 priorities max">
            <ol className="space-y-4">
              {strategy.priorities.map((p, i) => (
                <li key={p.title} className="flex gap-3">
                  <span className="font-mono text-xs text-signal">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>
                    <span className="block text-sm font-medium">{p.title}</span>
                    <span className="text-sm text-muted-foreground">{p.reason}</span>
                  </span>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
      ) : (
        <EmptyState
          line="No strategy generated for next week yet."
          hint="ActionOS reads your planned vs completed work, your outputs and your blockers, then picks three priorities."
        />
      )}
    </div>
  );
}
