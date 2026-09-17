import { Link, createFileRoute } from "@tanstack/react-router";
import { FileUp, Loader2 } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { Degraded, PageHeader, Panel } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { processDrop } from "@/lib/ai.functions";
import { useStore } from "@/lib/store";
import type { Task } from "@/lib/types";

export const Route = createFileRoute("/app/drop")({
  head: () => ({
    meta: [
      { title: "Drop anything — ActionOS" },
      {
        name: "description",
        content:
          "Paste a transcript, article, PDF text, syllabus or chat response. ActionOS turns it into decisions, tasks and today's actions.",
      },
      { property: "og:title", content: "Drop anything — ActionOS" },
      { property: "og:description", content: "Information in, next actions out." },
    ],
  }),
  component: Drop,
});

const MODES = [
  { key: "summary", label: "Summarize" },
  { key: "decisions", label: "Extract decisions" },
  { key: "tasks", label: "Extract tasks" },
  { key: "roadmap", label: "Create roadmap" },
  { key: "checklist", label: "Create checklist" },
  { key: "today", label: "Create today's actions" },
] as const;

type Mode = (typeof MODES)[number]["key"];

interface Output {
  headline: string;
  points: string[];
  nextQuestion: string;
  actions: Task[];
}

function Drop() {
  const { state, addTasks } = useStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const [content, setContent] = useState("");
  const [mode, setMode] = useState<Mode>("tasks");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [output, setOutput] = useState<Output | null>(null);

  async function readFile(file: File) {
    if (file.size > 2_000_000) {
      toast.error("That file is too large. Paste the relevant part instead.");
      return;
    }
    try {
      const text = await file.text();
      setContent((c) => `${c}\n\n${text}`.trim().slice(0, 40000));
      toast.success(`${file.name} added`);
    } catch {
      toast.error("Couldn't read that file. Try pasting the text.");
    }
  }

  async function run(nextMode: Mode = mode) {
    if (content.trim().length < 10) return;
    setMode(nextMode);
    setLoading(true);
    setNotice(null);
    try {
      const res = await processDrop({
        data: { content: content.slice(0, 40000), mode: nextMode, objective: state.objective },
      });
      if (res.output) setOutput(res.output);
      else setNotice(res.message ?? "AI was unavailable — try again shortly.");
    } catch {
      setNotice("Couldn't process that right now.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Drop anything"
        title="Give ActionOS what you're already working with."
        description="A YouTube transcript, a Reddit thread, a long article, PDF text, a chat response, a syllabus, meeting notes. It never stops at a summary — it always answers what should happen next."
      />

      <Panel>
        <Textarea
          rows={9}
          value={content}
          placeholder="Paste your material here…"
          onChange={(e) => setContent(e.target.value)}
          className="resize-none border-border-strong bg-surface font-mono text-sm"
        />
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <input
            ref={fileRef}
            type="file"
            accept=".txt,.md,.csv,.json,.html"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void readFile(file);
              e.target.value = "";
            }}
          />
          <Button
            variant="outline"
            size="sm"
            className="border-border-strong"
            onClick={() => fileRef.current?.click()}
          >
            <FileUp className="mr-1.5 size-3.5" /> Attach a text file
          </Button>
          <span className="font-mono text-[11px] text-muted-foreground">
            {content.length.toLocaleString()} characters
          </span>
        </div>

        <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-4">
          {MODES.map((m) => (
            <Button
              key={m.key}
              size="sm"
              variant={m.key === mode ? "default" : "outline"}
              className={
                m.key === mode
                  ? "bg-signal text-signal-foreground hover:opacity-90"
                  : "border-border-strong"
              }
              disabled={loading || content.trim().length < 10}
              onClick={() => void run(m.key)}
            >
              {loading && m.key === mode ? (
                <Loader2 className="mr-1.5 size-3.5 animate-spin" />
              ) : null}
              {m.label}
            </Button>
          ))}
        </div>
      </Panel>

      <Degraded message={notice} />

      {output ? (
        <div className="animate-rise space-y-4">
          <Panel label="What this actually says">
            <p className="text-lg font-medium">{output.headline}</p>
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
              {output.points.map((p) => (
                <li key={p} className="flex gap-2">
                  <span className="text-signal">—</span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel className="border-signal/30 bg-signal/5" label="What should happen next">
            <p className="text-sm text-muted-foreground">{output.nextQuestion}</p>
            <ol className="mt-4 space-y-3">
              {output.actions.map((t) => (
                <li key={t.id} className="text-sm">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono text-xs text-muted-foreground">{t.minutes}m</span>
                    <span className="font-medium">{t.title}</span>
                  </div>
                  <p className="mt-1 text-muted-foreground">{t.dod}</p>
                </li>
              ))}
            </ol>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button
                className="bg-signal text-signal-foreground hover:opacity-90"
                onClick={() => {
                  addTasks(output.actions, true);
                  toast.success("Added to today's mission");
                }}
              >
                Add to today
              </Button>
              <Button asChild variant="outline" className="border-border-strong">
                <Link to="/app/today">Go to Today</Link>
              </Button>
            </div>
          </Panel>
        </div>
      ) : null}
    </div>
  );
}
