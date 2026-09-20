import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Loader2, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Degraded, EmptyState, PageHeader, Panel } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { generateToday } from "@/lib/ai.functions";
import { useDerived, useStore } from "@/lib/store";

export const Route = createFileRoute("/app/today")({
  head: () => ({
    meta: [
      { title: "Today — ActionOS" },
      {
        name: "description",
        content: "One screen that answers what you should actually do today, sized to your time.",
      },
      { property: "og:title", content: "Today — ActionOS" },
      { property: "og:description", content: "Your mission for today, and the one thing that matters most." },
    ],
  }),
  component: Today,
});

const BUDGETS = [60, 120, 180];

function Today() {
  const { state, addTasks } = useStore();
  const { today, minutesToday, leverage, blocked } = useDerived();
  const [budget, setBudget] = useState(120);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function regenerate() {
    setLoading(true);
    setNotice(null);
    try {
      const res = await generateToday({
        data: {
          objective: state.objective,
          minutes: budget,
          open: state.tasks.filter((t) => t.status === "todo").map((t) => t.title),
          blockers: blocked.map((t) => t.blocker ?? t.title),
        },
      });
      if (res.tasks.length) {
        addTasks(res.tasks, true);
        toast.success("Today's mission rebuilt");
      } else {
        setNotice(res.message ?? "AI was unavailable — keeping your existing queue.");
      }
    } catch {
      setNotice("Couldn't reach the planner. Your existing queue is unchanged.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Today"
        title="What should you actually do today?"
        description="Not everything you could do. The sequence that moves your objective, sized to the time you have."
      />

      <Degraded message={notice} />

      <Panel className="border-signal/30 bg-signal/5" label="Today's highest-leverage action">
        {leverage ? (
          <>
            <p className="text-xl font-medium sm:text-2xl">{leverage}</p>
            <Button
              asChild
              size="lg"
              className="mt-5 bg-signal text-signal-foreground hover:opacity-90"
            >
              <Link to="/app/execute" search={{ task: undefined }}>
                Start <ArrowRight className="ml-1.5 size-4" />
              </Link>
            </Button>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">Nothing queued. Build a mission below.</p>
        )}
      </Panel>

      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="label-xs">
            Your {Math.floor(minutesToday / 60)}h {minutesToday % 60}m mission
          </p>
          <div className="flex items-center gap-2">
            <div className="flex rounded-md border border-border bg-surface p-0.5">
              {BUDGETS.map((b) => (
                <button
                  key={b}
                  onClick={() => setBudget(b)}
                  className={`rounded px-2.5 py-1 font-mono text-[11px] transition-colors ${
                    budget === b ? "bg-accent text-foreground" : "text-muted-foreground"
                  }`}
                >
                  {b / 60}h
                </button>
              ))}
            </div>
            <Button
              variant="outline"
              size="sm"
              className="border-border-strong"
              onClick={() => void regenerate()}
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="mr-1.5 size-3.5 animate-spin" />
              ) : (
                <Sparkles className="mr-1.5 size-3.5" />
              )}
              Rebuild
            </Button>
          </div>
        </div>

        {today.length ? (
          <ol className="mt-4 space-y-3">
            {today.map((t, i) => (
              <li key={t.id} className="panel panel-hover p-5 hover:border-border-strong">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-mono text-xs text-muted-foreground">
                      {String(i + 1).padStart(2, "0")} · {t.minutes} min
                    </p>
                    <h2 className="mt-2 text-base font-medium">{t.title}</h2>
                    <p className="mt-1.5 text-sm text-muted-foreground">{t.why}</p>
                    <p className="mt-3 text-sm">
                      <span className="label-xs">Done when</span>
                      <span className="mt-1 block text-muted-foreground">{t.dod}</span>
                    </p>
                  </div>
                  <Button asChild size="sm" variant="outline" className="border-border-strong">
                    <Link to="/app/execute" search={{ task: t.id }}>
                      Start
                    </Link>
                  </Button>
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <div className="mt-4">
            <EmptyState
              line="No mission for today yet."
              hint="Pick a time budget and ActionOS will sequence your next session."
              action={
                <Button
                  className="bg-signal text-signal-foreground hover:opacity-90"
                  onClick={() => void regenerate()}
                  disabled={loading}
                >
                  Build today's mission
                </Button>
              }
            />
          </div>
        )}
      </section>
    </div>
  );
}
