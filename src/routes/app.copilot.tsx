import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Loader2, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Degraded, PageHeader, Panel } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { askCopilot } from "@/lib/ai.functions";
import { useDerived, useStore } from "@/lib/store";
import type { Task } from "@/lib/types";

export const Route = createFileRoute("/app/copilot")({
  head: () => ({
    meta: [
      { title: "Copilot — ActionOS" },
      {
        name: "description",
        content:
          "A context-aware copilot that knows your goal, tasks, blockers and outcomes — and always moves you toward execution.",
      },
      { property: "og:title", content: "Copilot — ActionOS" },
      { property: "og:description", content: "Not a chatbot. An execution partner." },
    ],
  }),
  component: Copilot,
});

interface Turn {
  role: "user" | "assistant";
  content: string;
  action?: Task | null;
}

const PROMPTS = [
  "I watched three hours of videos about starting a SaaS.",
  "I feel behind. What should I drop?",
  "I have 40 minutes. What's the best use of it?",
];

function Copilot() {
  const { state, addTasks } = useStore();
  const { open, blocked } = useDerived();
  const [input, setInput] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function send(message: string) {
    if (message.trim().length < 2) return;
    setTurns((t) => [...t, { role: "user", content: message }]);
    setInput("");
    setLoading(true);
    setNotice(null);
    try {
      const res = await askCopilot({
        data: {
          message,
          context: {
            objective: state.objective,
            constraints: state.constraints,
            openTasks: open.map((t) => t.title),
            blockers: blocked.map((b) => b.blocker ?? b.title),
            recentOutcomes: state.outcomes.slice(0, 5).map((o) => o.label),
          },
          history: turns.slice(-8).map((t) => ({ role: t.role, content: t.content })),
        },
      });
      if (res.reply) {
        setTurns((t) => [...t, { role: "assistant", content: res.reply!, action: res.action }]);
      } else {
        setNotice(res.message ?? "Copilot is unavailable right now.");
      }
    } catch {
      setNotice("Couldn't reach Copilot. Your next action is still on the Today screen.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="ActionOS Copilot"
        title="It already knows your context."
        description="Your objective, constraints, open actions, blockers and outcomes are in the conversation. It answers with a next action, not an essay."
      />

      <Panel label="Context in use">
        <div className="grid gap-4 text-sm sm:grid-cols-3">
          <div>
            <p className="label-xs">Objective</p>
            <p className="mt-1">{state.objective || "Not set"}</p>
          </div>
          <div>
            <p className="label-xs">Open actions</p>
            <p className="mt-1 font-mono">{open.length}</p>
          </div>
          <div>
            <p className="label-xs">Blockers</p>
            <p className="mt-1 font-mono">{blocked.length}</p>
          </div>
        </div>
      </Panel>

      <Degraded message={notice} />

      <div className="space-y-4">
        {turns.length === 0 ? (
          <div className="flex flex-wrap gap-2">
            {PROMPTS.map((p) => (
              <button
                key={p}
                onClick={() => void send(p)}
                className="rounded-md border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground"
              >
                {p}
              </button>
            ))}
          </div>
        ) : null}

        {turns.map((turn, i) => (
          <div
            key={i}
            className={
              turn.role === "user"
                ? "ml-auto max-w-[85%] rounded-xl border border-border bg-surface-raised px-4 py-3 text-sm"
                : "animate-rise max-w-[92%]"
            }
          >
            {turn.role === "user" ? (
              turn.content
            ) : (
              <div className="panel p-5">
                <p className="text-sm">{turn.content}</p>
                {turn.action ? (
                  <div className="mt-4 border-t border-border pt-4">
                    <p className="label-xs" style={{ color: "var(--signal)" }}>
                      Your next action
                    </p>
                    <p className="mt-2 text-sm font-medium">{turn.action.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{turn.action.why}</p>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {turn.action.minutes} min · Done when: {turn.action.dod}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        className="bg-signal text-signal-foreground hover:opacity-90"
                        onClick={() => {
                          addTasks([turn.action!], true);
                          toast.success("Added to today's mission");
                        }}
                      >
                        Add to today
                      </Button>
                      <Button asChild size="sm" variant="outline" className="border-border-strong">
                        <Link to="/app/execute" search={{ task: undefined }}>
                          Start now <ArrowRight className="ml-1.5 size-3.5" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        ))}

        {loading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" /> Reading your context…
          </div>
        ) : null}
      </div>

      <div className="sticky bottom-4">
        <div className="panel flex items-end gap-2 p-3">
          <Textarea
            rows={2}
            value={input}
            placeholder="Tell Copilot what you just did, or what you're stuck on…"
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void send(input);
              }
            }}
            className="resize-none border-0 bg-transparent focus-visible:ring-0"
          />
          <Button
            size="icon"
            className="bg-signal text-signal-foreground hover:opacity-90"
            disabled={loading || input.trim().length < 2}
            onClick={() => void send(input)}
          >
            <Send className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
