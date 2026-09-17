import { useEffect, useState } from "react";

const SOURCES = ["Google", "YouTube", "Reddit", "PDF", "ChatGPT", "Notes", "Emails"];

const STAGES = [
  {
    key: "decision",
    label: "Decision",
    body: "Build the interview-notes tool. Not the resume builder.",
  },
  {
    key: "plan",
    label: "Action plan",
    body: "Week 1 — 12 interviews → name 3 recurring problems → freeze scope.",
  },
  {
    key: "outcome",
    label: "Completed outcome",
    body: "MVP deployed. 12 interviews done. 2 users onboarded.",
  },
] as const;

/**
 * Hero visualisation: messy information collapsing into a decision,
 * a plan and an outcome. It demonstrates the core loop rather than decorating it.
 */
export function FlowVisual() {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 2200);
    return () => clearInterval(id);
  }, []);

  const stageIndex = tick % (STAGES.length + 1);

  return (
    <div className="panel grain relative overflow-hidden p-5 sm:p-7">
      <div className="hairline-grid pointer-events-none absolute inset-0 opacity-60" />
      <div className="relative">
        <p className="label-xs">Messy information</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {SOURCES.map((source, i) => (
            <span
              key={source}
              className="rounded-md border border-border bg-surface-raised px-2.5 py-1 font-mono text-[11px] text-muted-foreground transition-opacity duration-700"
              style={{ opacity: (tick + i) % 7 === 0 ? 1 : 0.55 }}
            >
              {source}
            </span>
          ))}
        </div>

        <div className="my-5 flex items-center gap-3">
          <svg viewBox="0 0 200 8" className="h-2 flex-1" preserveAspectRatio="none">
            <line
              x1="0"
              y1="4"
              x2="200"
              y2="4"
              stroke="currentColor"
              className="animate-flow text-signal"
              strokeWidth="1"
              strokeDasharray="6 6"
            />
          </svg>
          <span className="rounded-md border border-signal/40 bg-signal/10 px-2.5 py-1 font-mono text-[11px] tracking-widest text-signal uppercase">
            ActionOS AI
          </span>
          <svg viewBox="0 0 200 8" className="h-2 flex-1" preserveAspectRatio="none">
            <line
              x1="0"
              y1="4"
              x2="200"
              y2="4"
              stroke="currentColor"
              className="animate-flow text-signal"
              strokeWidth="1"
              strokeDasharray="6 6"
            />
          </svg>
        </div>

        <ol className="space-y-2.5">
          {STAGES.map((stage, i) => {
            const active = stageIndex > i;
            return (
              <li
                key={stage.key}
                className="rounded-lg border p-4 transition-all duration-500"
                style={{
                  borderColor: active ? "var(--border-strong)" : "var(--border)",
                  background: active ? "var(--surface-raised)" : "transparent",
                  opacity: active ? 1 : 0.4,
                }}
              >
                <p className="label-xs" style={{ color: active ? "var(--signal)" : undefined }}>
                  {stage.label}
                </p>
                <p className="mt-1.5 text-sm text-foreground">{stage.body}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
