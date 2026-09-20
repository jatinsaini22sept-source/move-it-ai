import { Link, createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, ArrowRight, CalendarClock, Flame } from "lucide-react";

import { EmptyState, Panel, Stat } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { useDerived, useStore } from "@/lib/store";

export const Route = createFileRoute("/app/")({
  head: () => ({
    meta: [
      { title: "Dashboard — ActionOS" },
      {
        name: "description",
        content:
          "Where you're going, what to do now, and whether you're actually making progress — in one screen.",
      },
      { property: "og:title", content: "Dashboard — ActionOS" },
      {
        property: "og:description",
        content: "Your objective, today's one thing, active projects, blockers and outcomes.",
      },
    ],
  }),
  component: Dashboard,
});

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

function Dashboard() {
  const { state } = useStore();
  const { today, done, blocked, minutesToday, leverage } = useDerived();

  if (!state.objective) {
    return (
      <EmptyState
        line="You don't have an objective yet."
        hint="ActionOS needs one thing to aim at before it can tell you what to do next."
        action={
          <Button asChild className="bg-signal text-signal-foreground hover:opacity-90">
            <Link to="/start">Set my objective</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="label-xs">{greeting()}, {state.name || "there"}</p>
        <h1 className="mt-3 text-sm text-muted-foreground">Current objective</h1>
        <p className="mt-1 text-2xl font-semibold sm:text-3xl">{state.objective}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {state.constraints.map((c) => (
            <span
              key={c}
              className="rounded-md border border-border bg-surface px-2.5 py-1 font-mono text-[11px] text-muted-foreground"
            >
              {c}
            </span>
          ))}
        </div>
      </div>

      <Panel className="border-signal/30 bg-signal/5" label="Today's one thing">
        {leverage ? (
          <>
            <p className="text-xl font-medium sm:text-2xl">{leverage}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              {today.length} actions queued · {minutesToday} minutes total
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button
                asChild
                size="lg"
                className="bg-signal text-signal-foreground hover:opacity-90"
              >
                <Link to="/app/execute" search={{ task: undefined }}>
                  Start <ArrowRight className="ml-1.5 size-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="border-border-strong">
                <Link to="/app/today">See today's mission</Link>
              </Button>
            </div>
          </>
        ) : (
          <EmptyState
            line="Nothing queued for today."
            hint="Generate a mission sized to the time you actually have."
            action={
              <Button asChild className="bg-signal text-signal-foreground hover:opacity-90">
                <Link to="/app/today">Build today's mission</Link>
              </Button>
            }
          />
        )}
      </Panel>

      <div className="grid gap-4 sm:grid-cols-3">
        <Panel>
          <Stat value={done.length} label="Actions completed" />
        </Panel>
        <Panel>
          <Stat
            value={
              <span className="flex items-center gap-2">
                {state.streak}
                <Flame className="size-4 text-warn" />
              </span>
            }
            label="Day execution streak"
          />
        </Panel>
        <Panel>
          <Stat value={state.outcomes.length} label="Real outcomes" />
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel label="Active projects">
          {state.projects.length ? (
            <ul className="space-y-3">
              {state.projects.map((p) => {
                const total = p.milestones.length || 1;
                const complete = p.milestones.filter((m) => m.done).length;
                return (
                  <li key={p.id}>
                    <Link
                      to="/app/projects"
                      className="block rounded-lg border border-border p-4 transition-colors hover:border-border-strong"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm font-medium">{p.name}</span>
                        <span className="font-mono text-[10px] tracking-widest text-signal uppercase">
                          {p.state}
                        </span>
                      </div>
                      <div className="mt-3 h-1 w-full rounded-full bg-muted">
                        <div
                          className="h-1 rounded-full bg-signal transition-all"
                          style={{ width: `${(complete / total) * 100}%` }}
                        />
                      </div>
                      <p className="mt-2 text-xs text-muted-foreground">
                        {complete}/{total} milestones · due {p.deadline}
                      </p>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState
              line="No projects yet."
              hint="Your first project starts with a problem worth solving."
              action={
                <Button asChild variant="outline" className="border-border-strong">
                  <Link to="/app/projects">Create project</Link>
                </Button>
              }
            />
          )}
        </Panel>

        <div className="space-y-4">
          <Panel label="Blockers">
            {blocked.length ? (
              <ul className="space-y-3">
                {blocked.map((t) => (
                  <li key={t.id} className="flex gap-2.5 text-sm">
                    <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warn" />
                    <span>
                      <span className="block">{t.title}</span>
                      <span className="text-muted-foreground">
                        {t.blocker ?? "Blocker not described yet"}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                Nothing blocked. If you stall mid-task, mark it blocked and ActionOS will solve the
                exact obstacle.
              </p>
            )}
          </Panel>

          <Panel label="Upcoming deadlines">
            {state.projects.length ? (
              <ul className="space-y-2.5 text-sm">
                {[...state.projects]
                  .sort((a, b) => a.deadline.localeCompare(b.deadline))
                  .slice(0, 3)
                  .map((p) => (
                    <li key={p.id} className="flex items-center gap-2.5">
                      <CalendarClock className="size-4 shrink-0 text-muted-foreground" />
                      <span className="min-w-0 flex-1 truncate">{p.name}</span>
                      <span className="font-mono text-xs text-muted-foreground">{p.deadline}</span>
                    </li>
                  ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">No deadlines set.</p>
            )}
          </Panel>

          <Panel label="Recent outcomes">
            {state.outcomes.length ? (
              <ul className="space-y-2.5 text-sm">
                {state.outcomes.slice(0, 3).map((o) => (
                  <li key={o.id}>
                    <span className="block">{o.label}</span>
                    <span className="text-xs text-muted-foreground">{o.detail}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                No outcomes yet — they arrive once actions produce results in the real world.
              </p>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
