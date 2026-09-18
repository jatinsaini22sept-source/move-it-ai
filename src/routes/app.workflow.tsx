import { createFileRoute } from "@tanstack/react-router";
import { ArrowDown, Check, Pencil } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { EmptyState, PageHeader } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/app/workflow")({
  head: () => ({
    meta: [
      { title: "Workflow — ActionOS" },
      {
        name: "description",
        content:
          "The path from goal to outcome as an editable workflow: objective, tasks, deadline, completion criteria and evidence per node.",
      },
      { property: "og:title", content: "Workflow — ActionOS" },
      { property: "og:description", content: "Your goal, broken into a sequence you can edit." },
    ],
  }),
  component: Workflow,
});

const STATUS_LABEL = {
  done: "Complete",
  active: "In progress",
  next: "Queued",
} as const;

function Workflow() {
  const { state, updateWorkflowNode } = useStore();
  const [editing, setEditing] = useState<string | null>(null);

  if (!state.workflow.length) {
    return (
      <div className="space-y-8">
        <PageHeader eyebrow="Workflow" title="No workflow yet." />
        <EmptyState
          line="A workflow is a goal with the guesswork removed."
          hint="Set an objective and ActionOS lays out the sequence from research to outcome."
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Workflow"
        title={state.objective || "Your workflow"}
        description="Each node carries its objective, tasks, deadline and completion criteria. Edit anything — the plan belongs to you."
      />

      <ol className="space-y-1">
        {state.workflow.map((node, i) => {
          const isEditing = editing === node.id;
          return (
            <li key={node.id}>
              <div
                className="panel panel-hover p-5"
                style={{
                  borderColor:
                    node.status === "active" ? "var(--signal)" : "var(--border)",
                  background:
                    node.status === "active" ? "oklch(0.78 0.132 168 / 6%)" : undefined,
                  opacity: node.status === "next" ? 0.85 : 1,
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-muted-foreground">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h2 className="font-mono text-sm tracking-widest uppercase">{node.title}</h2>
                    <span
                      className="rounded border px-1.5 py-0.5 font-mono text-[10px] tracking-widest uppercase"
                      style={{
                        borderColor:
                          node.status === "done" ? "var(--border-strong)" : "var(--signal)",
                        color:
                          node.status === "next" ? "var(--muted-foreground)" : "var(--signal)",
                      }}
                    >
                      {STATUS_LABEL[node.status]}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    {node.status !== "done" ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          updateWorkflowNode(node.id, { status: "done" });
                          const next = state.workflow[i + 1];
                          if (next && next.status === "next") {
                            updateWorkflowNode(next.id, { status: "active" });
                          }
                          toast.success(`${node.title} complete`);
                        }}
                      >
                        <Check className="mr-1.5 size-3.5" /> Mark complete
                      </Button>
                    ) : null}
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setEditing(isEditing ? null : node.id)}
                    >
                      <Pencil className="size-3.5" />
                    </Button>
                  </div>
                </div>

                {isEditing ? (
                  <div className="mt-4 space-y-3">
                    <Input
                      value={node.objective}
                      onChange={(e) => updateWorkflowNode(node.id, { objective: e.target.value })}
                      className="border-border-strong bg-surface"
                      placeholder="Objective"
                    />
                    <Textarea
                      rows={3}
                      value={node.tasks.join("\n")}
                      onChange={(e) =>
                        updateWorkflowNode(node.id, {
                          tasks: e.target.value.split("\n").filter(Boolean),
                        })
                      }
                      className="resize-none border-border-strong bg-surface"
                      placeholder="One task per line"
                    />
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Input
                        value={node.deadline}
                        onChange={(e) => updateWorkflowNode(node.id, { deadline: e.target.value })}
                        className="border-border-strong bg-surface"
                        placeholder="Deadline"
                      />
                      <Input
                        value={node.completion}
                        onChange={(e) =>
                          updateWorkflowNode(node.id, { completion: e.target.value })
                        }
                        className="border-border-strong bg-surface"
                        placeholder="Completion criteria"
                      />
                    </div>
                    <Button size="sm" variant="outline" className="border-border-strong" onClick={() => setEditing(null)}>
                      Done editing
                    </Button>
                  </div>
                ) : (
                  <div className="mt-3 grid gap-4 sm:grid-cols-[1.4fr_1fr]">
                    <div>
                      <p className="text-sm">{node.objective}</p>
                      <ul className="mt-2.5 space-y-1 text-sm text-muted-foreground">
                        {node.tasks.map((t) => (
                          <li key={t}>— {t}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-2.5 text-sm">
                      <p>
                        <span className="label-xs">Deadline</span>
                        <span className="mt-0.5 block text-muted-foreground">{node.deadline}</span>
                      </p>
                      <p>
                        <span className="label-xs">Complete when</span>
                        <span className="mt-0.5 block text-muted-foreground">
                          {node.completion}
                        </span>
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {i < state.workflow.length - 1 ? (
                <div className="flex justify-center py-1.5">
                  <ArrowDown className="size-4 text-muted-foreground/60" />
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
