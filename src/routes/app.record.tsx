import { createFileRoute } from "@tanstack/react-router";
import { FileText, Github, Globe, Image, ListChecks, Trophy } from "lucide-react";

import { EmptyState, PageHeader, Panel } from "@/components/bits";
import { useStore } from "@/lib/store";
import type { Evidence } from "@/lib/types";

export const Route = createFileRoute("/app/record")({
  head: () => ({
    meta: [
      { title: "My execution record — ActionOS" },
      {
        name: "description",
        content:
          "A timeline of what you actually accomplished, backed by evidence: repos, deploys, documents and results.",
      },
      { property: "og:title", content: "My execution record — ActionOS" },
      { property: "og:description", content: "Proof of work, not a streak badge." },
    ],
  }),
  component: Record,
});

const ICONS: Record<Evidence["type"], typeof Github> = {
  github: Github,
  deploy: Globe,
  document: FileText,
  screenshot: Image,
  result: Trophy,
  note: ListChecks,
};

function Record() {
  const { state } = useStore();
  const timeline = [
    ...state.evidence.map((e) => ({
      id: e.id,
      date: e.date,
      title: e.taskTitle,
      detail: e.value,
      type: e.type,
      kind: "evidence" as const,
    })),
    ...state.outcomes.map((o) => ({
      id: o.id,
      date: o.date,
      title: o.label,
      detail: o.detail,
      type: "result" as Evidence["type"],
      kind: "outcome" as const,
    })),
  ].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="My execution record"
        title="What you actually accomplished."
        description="Evidence strengthens your history. A completed action without evidence still counts — it just proves less."
      />

      {timeline.length ? (
        <Panel>
          <ol className="relative space-y-6 border-l border-border pl-6">
            {timeline.map((item) => {
              const Icon = ICONS[item.type] ?? ListChecks;
              return (
                <li key={`${item.kind}-${item.id}`} className="relative">
                  <span
                    className="absolute top-1 -left-[31px] flex size-[22px] items-center justify-center rounded-full border"
                    style={{
                      borderColor:
                        item.kind === "outcome" ? "var(--signal)" : "var(--border-strong)",
                      background: "var(--surface)",
                    }}
                  >
                    <Icon
                      className="size-3"
                      style={{
                        color:
                          item.kind === "outcome" ? "var(--signal)" : "var(--muted-foreground)",
                      }}
                    />
                  </span>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-sm font-medium">{item.title}</p>
                    <span className="font-mono text-xs text-muted-foreground">{item.date}</span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{item.detail}</p>
                  <p className="mt-1 font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
                    {item.kind === "outcome" ? "Outcome" : item.type}
                  </p>
                </li>
              );
            })}
          </ol>
        </Panel>
      ) : (
        <EmptyState
          line="Your record is empty — for now."
          hint="Complete an action in execution mode and attach a repo, a link or a result. That's the first entry."
        />
      )}
    </div>
  );
}
