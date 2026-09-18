import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { EmptyState, PageHeader, Panel } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useStore } from "@/lib/store";
import type { Project, ProjectState } from "@/lib/types";

export const Route = createFileRoute("/app/projects")({
  head: () => ({
    meta: [
      { title: "Projects — ActionOS" },
      {
        name: "description",
        content:
          "Projects with an objective, why it matters, milestones, blockers, evidence and outcome — not a list of chores.",
      },
      { property: "og:title", content: "Projects — ActionOS" },
      { property: "og:description", content: "From IDEA to COMPLETED, with real progress." },
    ],
  }),
  component: Projects,
});

const STATES: ProjectState[] = [
  "IDEA",
  "PLANNING",
  "BUILDING",
  "BLOCKED",
  "SHIPPED",
  "ITERATING",
  "COMPLETED",
];

function Projects() {
  const { state, update, updateProject } = useStore();
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState({ name: "", objective: "", why: "", deadline: "" });

  function create() {
    if (draft.name.trim().length < 2) return;
    const project: Project = {
      id: Math.random().toString(36).slice(2, 10),
      name: draft.name.trim(),
      objective: draft.objective.trim() || "Define the objective",
      why: draft.why.trim() || "Explain why this matters before building it.",
      deadline: draft.deadline.trim() || "No deadline",
      state: "IDEA",
      milestones: [],
    };
    update({ projects: [project, ...state.projects] });
    setDraft({ name: "", objective: "", why: "", deadline: "" });
    setCreating(false);
    toast.success("Project created");
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Projects"
        title="What you're actually building."
        description="Every project carries an objective, the reason it matters, milestones and evidence of progress."
        action={
          <Button
            className="bg-signal text-signal-foreground hover:opacity-90"
            onClick={() => setCreating((c) => !c)}
          >
            <Plus className="mr-1.5 size-4" /> New project
          </Button>
        }
      />

      {creating ? (
        <Panel label="New project">
          <div className="space-y-3">
            <Input
              autoFocus
              value={draft.name}
              placeholder="Project name"
              onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
              className="border-border-strong bg-surface"
            />
            <Input
              value={draft.objective}
              placeholder="Objective — the result, not the activity"
              onChange={(e) => setDraft((d) => ({ ...d, objective: e.target.value }))}
              className="border-border-strong bg-surface"
            />
            <Textarea
              rows={2}
              value={draft.why}
              placeholder="Why this matters"
              onChange={(e) => setDraft((d) => ({ ...d, why: e.target.value }))}
              className="resize-none border-border-strong bg-surface"
            />
            <Input
              value={draft.deadline}
              placeholder="Deadline (e.g. 2026-11-14)"
              onChange={(e) => setDraft((d) => ({ ...d, deadline: e.target.value }))}
              className="border-border-strong bg-surface"
            />
            <div className="flex gap-2">
              <Button
                className="bg-signal text-signal-foreground hover:opacity-90"
                onClick={create}
              >
                Create project
              </Button>
              <Button variant="ghost" onClick={() => setCreating(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </Panel>
      ) : null}

      {state.projects.length ? (
        <div className="space-y-4">
          {state.projects.map((p) => {
            const total = p.milestones.length || 1;
            const complete = p.milestones.filter((m) => m.done).length;
            const tasks = state.tasks.filter((t) => t.projectId === p.id);
            const evidence = state.evidence.filter((e) =>
              tasks.some((t) => t.title === e.taskTitle),
            );
            return (
              <Panel key={p.id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-lg font-medium">{p.name}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">{p.objective}</p>
                  </div>
                  <select
                    value={p.state}
                    onChange={(e) =>
                      updateProject(p.id, { state: e.target.value as ProjectState })
                    }
                    className="rounded-md border border-border-strong bg-surface px-2 py-1 font-mono text-[11px] tracking-widest text-signal uppercase"
                  >
                    {STATES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <p className="mt-4 text-sm">
                  <span className="label-xs">Why it matters</span>
                  <span className="mt-1 block text-muted-foreground">{p.why}</span>
                </p>

                <div className="mt-5">
                  <div className="flex items-center justify-between font-mono text-[11px] text-muted-foreground">
                    <span>
                      {complete}/{p.milestones.length} milestones
                    </span>
                    <span>due {p.deadline}</span>
                  </div>
                  <div className="mt-2 h-1.5 rounded-full bg-muted">
                    <div
                      className="h-1.5 rounded-full bg-signal transition-all duration-500"
                      style={{ width: `${(complete / total) * 100}%` }}
                    />
                  </div>
                </div>

                {p.milestones.length ? (
                  <ul className="mt-4 space-y-2">
                    {p.milestones.map((m) => (
                      <li key={m.id}>
                        <label className="flex cursor-pointer items-center gap-2.5 text-sm">
                          <input
                            type="checkbox"
                            checked={m.done}
                            onChange={() =>
                              updateProject(p.id, {
                                milestones: p.milestones.map((x) =>
                                  x.id === m.id ? { ...x, done: !x.done } : x,
                                ),
                              })
                            }
                            className="size-4 accent-[var(--signal)]"
                          />
                          <span className={m.done ? "text-muted-foreground line-through" : ""}>
                            {m.title}
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 text-sm text-muted-foreground">
                    No milestones yet — break this into checkpoints you can prove.
                  </p>
                )}

                <div className="mt-5 grid gap-4 border-t border-border pt-4 text-sm sm:grid-cols-3">
                  <div>
                    <p className="label-xs">Open tasks</p>
                    <p className="mt-1 font-mono">
                      {tasks.filter((t) => t.status === "todo").length}
                    </p>
                  </div>
                  <div>
                    <p className="label-xs">Blockers</p>
                    <p className="mt-1 font-mono">
                      {tasks.filter((t) => t.status === "blocked").length}
                    </p>
                  </div>
                  <div>
                    <p className="label-xs">Evidence</p>
                    <p className="mt-1 font-mono">{evidence.length}</p>
                  </div>
                </div>
              </Panel>
            );
          })}
        </div>
      ) : (
        <EmptyState
          line="Your first project starts with a problem worth solving."
          hint="Name the problem, then the result that proves you solved it."
          action={
            <Button
              className="bg-signal text-signal-foreground hover:opacity-90"
              onClick={() => setCreating(true)}
            >
              Create project
            </Button>
          }
        />
      )}
    </div>
  );
}
