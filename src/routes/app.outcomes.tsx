import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Chain, EmptyState, PageHeader, Panel, Stat } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDerived, useStore } from "@/lib/store";

export const Route = createFileRoute("/app/outcomes")({
  head: () => ({
    meta: [
      { title: "Outcomes — ActionOS" },
      {
        name: "description",
        content:
          "Task counts don't matter. ActionOS tracks the chain from goal to actions to outputs to real outcomes.",
      },
      { property: "og:title", content: "Outcomes — ActionOS" },
      { property: "og:description", content: "Goal → actions → outputs → outcome." },
    ],
  }),
  component: Outcomes,
});

function Outcomes() {
  const { state, addOutcome } = useStore();
  const { done, blocked } = useDerived();
  const [label, setLabel] = useState("");
  const [detail, setDetail] = useState("");

  const outputs = state.evidence.length;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Outcome tracking"
        title="Did any of this actually change something?"
        description="Completed tasks are not progress. Outputs and outcomes are. This screen keeps the difference visible."
      />

      <Panel label="The chain">
        <Chain items={["Goal", "Actions", "Outputs", "Outcome"]} />
        <div className="mt-6 grid gap-6 sm:grid-cols-4">
          <div>
            <p className="label-xs">Goal</p>
            <p className="mt-1.5 text-sm">{state.objective || "Not set"}</p>
          </div>
          <Stat value={done.length} label="Actions completed" />
          <Stat value={outputs} label="Outputs with evidence" />
          <Stat value={state.outcomes.length} label="Real-world outcomes" />
        </div>
        {blocked.length ? (
          <p className="mt-6 border-t border-border pt-4 text-sm text-muted-foreground">
            {blocked.length} action{blocked.length > 1 ? "s" : ""} blocked — those are the ones
            costing you outcomes right now.
          </p>
        ) : null}
      </Panel>

      <Panel label="Log an outcome">
        <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <Input
            value={label}
            placeholder="3 interviews, 1 offer"
            onChange={(e) => setLabel(e.target.value)}
            className="border-border-strong bg-surface"
          />
          <Input
            value={detail}
            placeholder="What produced it"
            onChange={(e) => setDetail(e.target.value)}
            className="border-border-strong bg-surface"
          />
          <Button
            className="bg-signal text-signal-foreground hover:opacity-90"
            disabled={label.trim().length < 2}
            onClick={() => {
              addOutcome({
                id: Math.random().toString(36).slice(2, 10),
                label: label.trim(),
                detail: detail.trim() || "No detail",
                date: new Date().toISOString().slice(0, 10),
              });
              setLabel("");
              setDetail("");
              toast.success("Outcome recorded");
            }}
          >
            <Plus className="mr-1.5 size-4" /> Add
          </Button>
        </div>
      </Panel>

      {state.outcomes.length ? (
        <Panel label="Outcomes">
          <ul className="space-y-4">
            {state.outcomes.map((o) => (
              <li key={o.id} className="border-b border-border pb-4 last:border-0 last:pb-0">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm font-medium">{o.label}</p>
                  <span className="font-mono text-xs text-muted-foreground">{o.date}</span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{o.detail}</p>
              </li>
            ))}
          </ul>
        </Panel>
      ) : (
        <EmptyState
          line="No outcomes yet — and that's fine this early."
          hint="An outcome is something the world does back: a reply, an offer, a user, a result."
        />
      )}
    </div>
  );
}
