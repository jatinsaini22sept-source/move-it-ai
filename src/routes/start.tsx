import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Loader2 } from "lucide-react";
import { useState } from "react";

import { Chain, Degraded } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { generatePlan } from "@/lib/ai.functions";
import { useStore } from "@/lib/store";
import type { Plan } from "@/lib/types";

export const Route = createFileRoute("/start")({
  head: () => ({
    meta: [
      { title: "Turn your goal into action — ActionOS" },
      {
        name: "description",
        content:
          "Answer five questions and ActionOS builds your execution plan, your first session and your definition of done.",
      },
      { property: "og:title", content: "Turn your goal into action — ActionOS" },
      {
        property: "og:description",
        content: "Goal in, plan out. Your first action in under 60 seconds.",
      },
    ],
  }),
  component: Start,
});

const STEPS = [
  {
    key: "objective",
    question: "What are you trying to accomplish?",
    placeholder: "I want to get my first software internship in 90 days.",
    hint: "One sentence. Be specific about the result, not the activity.",
    rows: 3,
  },
  {
    key: "deadline",
    question: "What is your deadline?",
    placeholder: "90 days — by the end of December.",
    hint: "A rough date is enough. It changes the whole sequence.",
    rows: 2,
  },
  {
    key: "hours",
    question: "How much time can you realistically spend?",
    placeholder: "2 hours per day on weekdays.",
    hint: "Realistically. Plans built on fantasy time budgets fail in week two.",
    rows: 2,
  },
  {
    key: "blocker",
    question: "What is stopping you right now?",
    placeholder: "I keep starting courses and never finishing anything.",
    hint: "Naming the obstacle is how ActionOS designs around it.",
    rows: 2,
  },
  {
    key: "material",
    question: "Give me anything you've already collected.",
    placeholder:
      "Paste a roadmap, syllabus, transcript, notes, article or a link. Or leave this empty.",
    hint: "Optional — but it makes the plan sharper.",
    rows: 6,
  },
] as const;

type Answers = Record<(typeof STEPS)[number]["key"], string>;

function Start() {
  const navigate = useNavigate();
  const { applyPlan } = useStore();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({
    objective: "",
    deadline: "",
    hours: "",
    blocker: "",
    material: "",
  });
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const current = STEPS[step]!;
  const value = answers[current.key];

  async function build() {
    setLoading(true);
    setError(null);
    try {
      const res = await generatePlan({
        data: {
          objective: answers.objective,
          deadline: answers.deadline || undefined,
          hours: answers.hours || undefined,
          level: answers.blocker || undefined,
          blocker: answers.blocker || undefined,
          material: answers.material || undefined,
        },
      });
      setPlan(res.plan);
      setNotice(res.degraded ? (res.message ?? "AI was unavailable.") : null);
    } catch {
      setError("Couldn't build the plan just now. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <Understanding
        lines={[
          "Understanding your goal…",
          "Separating what matters from what doesn't…",
          "Sequencing your execution plan…",
        ]}
      />
    );
  }

  if (plan) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-14">
        <Degraded message={notice} />
        <div className="animate-rise mt-4">
          <p className="label-xs">Your objective</p>
          <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">{plan.objective}</h1>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <section className="panel p-5">
              <p className="label-xs">Constraints</p>
              <ul className="mt-3 space-y-1.5 text-sm">
                {plan.constraints.map((c) => (
                  <li key={c} className="text-muted-foreground">
                    {c}
                  </li>
                ))}
              </ul>
            </section>
            <section className="panel p-5">
              <p className="label-xs">What actually matters</p>
              <ul className="mt-3 space-y-1.5 text-sm">
                {plan.matters.map((m) => (
                  <li key={m} className="flex gap-2">
                    <span className="text-signal">—</span>
                    <span className="text-muted-foreground">{m}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <section className="mt-8">
            <p className="label-xs">Your mission</p>
            <ol className="mt-4 space-y-3">
              {plan.phases.map((phase, i) => (
                <li key={phase.title} className="panel p-5">
                  <div className="flex items-baseline justify-between gap-3">
                    <h2 className="text-base font-medium">
                      <span className="mr-2 font-mono text-xs text-signal">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {phase.title}
                    </h2>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {phase.window}
                    </span>
                  </div>
                  <ul className="mt-3 space-y-2 text-sm">
                    {phase.steps.map((s) => (
                      <li key={s.title}>
                        <p>{s.title}</p>
                        <p className="text-muted-foreground">{s.detail}</p>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </section>

          <section className="panel mt-8 border-signal/30 bg-signal/5 p-5 sm:p-6">
            <p className="label-xs" style={{ color: "var(--signal)" }}>
              Your next 90 minutes
            </p>
            <ol className="mt-4 space-y-3">
              {plan.firstActions.map((t) => (
                <li key={t.id} className="flex gap-3 text-sm">
                  <span className="font-mono text-xs text-muted-foreground">{t.minutes}m</span>
                  <span>
                    <span className="block">{t.title}</span>
                    <span className="text-muted-foreground">{t.dod}</span>
                  </span>
                </li>
              ))}
            </ol>
            {plan.firstDod ? (
              <p className="mt-4 border-t border-border pt-4 text-sm">
                <span className="label-xs">Definition of done</span>
                <span className="mt-1 block text-muted-foreground">{plan.firstDod}</span>
              </p>
            ) : null}
            <Button
              size="lg"
              className="mt-5 w-full bg-signal text-signal-foreground hover:opacity-90 sm:w-auto"
              onClick={() => {
                applyPlan(plan, answers.objective.split(" ")[0] ?? "");
                navigate({ to: "/app/execute", search: { task: undefined } });
              }}
            >
              Start my first action <ArrowRight className="ml-1.5 size-4" />
            </Button>
          </section>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button
              variant="outline"
              className="border-border-strong"
              onClick={() => {
                setPlan(null);
                setStep(0);
              }}
            >
              Change my answers
            </Button>
            <Button asChild variant="ghost">
              <Link to="/app">Explore the demo workspace instead</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-5 py-14">
      <div className="flex items-center justify-between">
        <Chain items={["Goal", "Deadline", "Time", "Blocker", "Material"]} />
        <span className="font-mono text-xs text-muted-foreground">
          {step + 1}/{STEPS.length}
        </span>
      </div>

      <div key={current.key} className="animate-rise mt-8">
        <h1 className="text-2xl font-semibold sm:text-3xl">{current.question}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{current.hint}</p>
        <Textarea
          autoFocus
          rows={current.rows}
          value={value}
          placeholder={current.placeholder}
          onChange={(e) => setAnswers((a) => ({ ...a, [current.key]: e.target.value }))}
          className="mt-5 resize-none border-border-strong bg-surface text-base"
        />
      </div>

      {error ? <p className="mt-4 text-sm text-destructive">{error}</p> : null}

      <div className="mt-6 flex items-center gap-3">
        {step > 0 ? (
          <Button variant="ghost" onClick={() => setStep((s) => s - 1)}>
            Back
          </Button>
        ) : (
          <Button asChild variant="ghost">
            <Link to="/">Cancel</Link>
          </Button>
        )}
        <Button
          className="bg-signal text-signal-foreground hover:opacity-90"
          disabled={step === 0 && value.trim().length < 3}
          onClick={() => {
            if (step === STEPS.length - 1) void build();
            else setStep((s) => s + 1);
          }}
        >
          {step === STEPS.length - 1 ? "Build my execution plan" : "Continue"}
          <ArrowRight className="ml-1.5 size-4" />
        </Button>
        {step > 0 && step < STEPS.length - 1 ? (
          <button
            className="font-mono text-[11px] tracking-widest text-muted-foreground uppercase hover:text-foreground"
            onClick={() => setStep((s) => s + 1)}
          >
            Skip
          </button>
        ) : null}
      </div>
    </div>
  );
}

function Understanding({ lines }: { lines: string[] }) {
  return (
    <div className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-5">
      <Loader2 className="size-5 animate-spin text-signal" />
      <ol className="mt-6 space-y-3">
        {lines.map((line, i) => (
          <li
            key={line}
            className="animate-pulse-soft text-lg"
            style={{ animationDelay: `${i * 400}ms` }}
          >
            {line}
          </li>
        ))}
      </ol>
      <p className="mt-8 font-mono text-xs text-muted-foreground">
        This usually takes a few seconds.
      </p>
    </div>
  );
}
