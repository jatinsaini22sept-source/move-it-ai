import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Check, Loader2, Pause, Play, SkipForward, TriangleAlert, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { Degraded, EmptyState } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { unblock } from "@/lib/ai.functions";
import { useDerived, useStore } from "@/lib/store";

export const Route = createFileRoute("/app/execute")({
  validateSearch: (search: Record<string, unknown>) => ({
    task: typeof search["task"] === "string" ? (search["task"] as string) : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Execution mode — ActionOS" },
      {
        name: "description",
        content: "One task, one timer, one definition of done. Everything else is hidden.",
      },
      { property: "og:title", content: "Execution mode — ActionOS" },
      { property: "og:description", content: "Distraction-free execution with blocker support." },
    ],
  }),
  component: Execute,
});

function Execute() {
  const search = Route.useSearch();
  const taskId = search.task;
  const navigate = useNavigate();
  const { state, setTaskStatus, addEvidence } = useStore();
  const { today } = useDerived();

  const task = useMemo(
    () => state.tasks.find((t) => t.id === taskId) ?? today[0],
    [state.tasks, taskId, today],
  );

  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [mode, setMode] = useState<"run" | "blocked" | "evidence">("run");
  const [blockerText, setBlockerText] = useState("");
  const [help, setHelp] = useState<{
    reframe: string;
    explanation: string;
    steps: string[];
    resumeIn: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [evidenceValue, setEvidenceValue] = useState("");

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  if (!task) {
    return (
      <EmptyState
        line="Nothing to execute right now."
        hint="Build today's mission and ActionOS will drop you straight into the first action."
        action={
          <Button asChild className="bg-signal text-signal-foreground hover:opacity-90">
            <Link to="/app/today">Go to Today</Link>
          </Button>
        }
      />
    );
  }

  const active = task;
  const target = active.minutes * 60;
  const progress = Math.min(100, (seconds / target) * 100);
  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  async function askForHelp() {
    if (blockerText.trim().length < 3) return;
    setLoading(true);
    setNotice(null);
    try {
      const res = await unblock({
        data: { task: active.title, dod: active.dod, blocker: blockerText },
      });
      if (res.help) setHelp(res.help);
      else setNotice(res.message ?? "AI was unavailable.");
    } catch {
      setNotice("Couldn't reach the assistant. Write down the blocker and move to the next action.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center justify-between">
        <p className="label-xs">Execution mode</p>
        <Button asChild variant="ghost" size="sm">
          <Link to="/app/today">
            <X className="mr-1.5 size-4" /> Exit
          </Link>
        </Button>
      </div>

      <div className="animate-rise mt-6">
        <p className="label-xs">Current task</p>
        <h1 className="mt-3 text-2xl font-semibold sm:text-3xl">{task.title}</h1>

        <dl className="mt-8 space-y-5">
          <div>
            <dt className="label-xs">Why this matters</dt>
            <dd className="mt-1.5 text-sm text-muted-foreground">{task.why}</dd>
          </div>
          <div>
            <dt className="label-xs">Estimated time</dt>
            <dd className="mt-1.5 text-sm text-muted-foreground">{active.minutes} minutes</dd>
          </div>
          <div>
            <dt className="label-xs">Definition of done</dt>
            <dd className="mt-1.5 text-sm text-muted-foreground">{task.dod}</dd>
          </div>
        </dl>

        <div className="panel mt-8 p-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-4xl tabular-nums">
              {mm}:{ss}
            </span>
            <Button
              onClick={() => setRunning((r) => !r)}
              className="bg-signal text-signal-foreground hover:opacity-90"
            >
              {running ? (
                <>
                  <Pause className="mr-1.5 size-4" /> Pause
                </>
              ) : (
                <>
                  <Play className="mr-1.5 size-4" /> Start timer
                </>
              )}
            </Button>
          </div>
          <div className="mt-4 h-1 w-full rounded-full bg-muted">
            <div
              className="h-1 rounded-full bg-signal transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {mode === "run" ? (
          <div className="mt-6 flex flex-wrap gap-2">
            <Button
              className="bg-signal text-signal-foreground hover:opacity-90"
              onClick={() => {
                setRunning(false);
                setMode("evidence");
              }}
            >
              <Check className="mr-1.5 size-4" /> Done
            </Button>
            <Button
              variant="outline"
              className="border-border-strong"
              onClick={() => {
                setRunning(false);
                setMode("blocked");
              }}
            >
              <TriangleAlert className="mr-1.5 size-4" /> Blocked
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setTaskStatus(task.id, "skipped");
                toast("Skipped — it stays in your record as skipped, not failed.");
                navigate({ to: "/app/today" });
              }}
            >
              <SkipForward className="mr-1.5 size-4" /> Skip
            </Button>
            <Button variant="ghost" onClick={() => setMode("blocked")}>
              Need help
            </Button>
          </div>
        ) : null}

        {mode === "evidence" ? (
          <section className="panel mt-6 border-signal/30 bg-signal/5 p-5">
            <p className="label-xs" style={{ color: "var(--signal)" }}>
              Add evidence (optional)
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              A repo, a link, a result, a screenshot description. You can complete without it — but
              evidence is what makes your record real.
            </p>
            <Textarea
              rows={2}
              value={evidenceValue}
              placeholder="github.com/me/project — first commit pushed"
              onChange={(e) => setEvidenceValue(e.target.value)}
              className="mt-4 resize-none border-border-strong bg-surface"
            />
            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                className="bg-signal text-signal-foreground hover:opacity-90"
                onClick={() => {
                  setTaskStatus(task.id, "done");
                  if (evidenceValue.trim()) {
                    addEvidence({
                      id: Math.random().toString(36).slice(2, 10),
                      taskTitle: task.title,
                      type: evidenceValue.includes("github")
                        ? "github"
                        : evidenceValue.startsWith("http")
                          ? "deploy"
                          : "note",
                      value: evidenceValue.trim(),
                      date: new Date().toISOString().slice(0, 10),
                    });
                  }
                  toast.success("Action completed", { description: task.dod });
                  navigate({ to: "/app/today" });
                }}
              >
                Complete action
              </Button>
              <Button variant="ghost" onClick={() => setMode("run")}>
                Back to task
              </Button>
            </div>
          </section>
        ) : null}

        {mode === "blocked" ? (
          <section className="panel mt-6 p-5">
            <p className="label-xs">What's blocking you?</p>
            <Textarea
              rows={3}
              autoFocus
              value={blockerText}
              placeholder="I don't understand how APIs work."
              onChange={(e) => setBlockerText(e.target.value)}
              className="mt-3 resize-none border-border-strong bg-surface"
            />
            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                className="bg-signal text-signal-foreground hover:opacity-90"
                disabled={loading}
                onClick={() => void askForHelp()}
              >
                {loading ? <Loader2 className="mr-1.5 size-4 animate-spin" /> : null}
                Solve this blocker
              </Button>
              <Button
                variant="outline"
                className="border-border-strong"
                onClick={() => {
                  setTaskStatus(task.id, "blocked", blockerText || "Not described");
                  toast("Logged as a blocker — it will show up in your weekly review.");
                  navigate({ to: "/app/today" });
                }}
              >
                Log as blocker and move on
              </Button>
              <Button variant="ghost" onClick={() => setMode("run")}>
                Back to task
              </Button>
            </div>

            <div className="mt-5">
              <Degraded message={notice} />
            </div>

            {help ? (
              <div className="animate-rise mt-5 space-y-4 border-t border-border pt-5">
                <p className="text-sm">
                  Don't switch into another three-hour course. Let's solve the exact problem blocking
                  today's task.
                </p>
                <p className="text-sm font-medium">{help.reframe}</p>
                <p className="text-sm text-muted-foreground">{help.explanation}</p>
                <ol className="space-y-1.5 text-sm">
                  {help.steps.map((s, i) => (
                    <li key={s} className="flex gap-2.5">
                      <span className="font-mono text-xs text-signal">{i + 1}</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ol>
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    className="bg-signal text-signal-foreground hover:opacity-90"
                    onClick={() => {
                      setMode("run");
                      setRunning(true);
                    }}
                  >
                    Resume task
                  </Button>
                  <span className="font-mono text-xs text-muted-foreground">
                    Back on track in ~{help.resumeIn}
                  </span>
                </div>
              </div>
            ) : null}
          </section>
        ) : null}
      </div>
    </div>
  );
}
