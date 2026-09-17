import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";

import { FlowVisual } from "@/components/flow-visual";
import { Chain } from "@/components/bits";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ActionOS — You don't need more information" },
      {
        name: "description",
        content:
          "ActionOS turns messy information, goals, documents and decisions into clear actions — then helps you execute them. Stop collecting information. Start doing.",
      },
      { property: "og:title", content: "ActionOS — You don't need more information" },
      {
        property: "og:description",
        content:
          "An AI execution layer between your information and real-world actions. Goal in, next action out.",
      },
    ],
  }),
  component: Landing,
});

const HOW = [
  {
    step: "01",
    title: "Give it your goal or your pile",
    body: "A sentence, a 100-page roadmap, a transcript, a syllabus, a screenshot — or all of them at once.",
  },
  {
    step: "02",
    title: "It decides what actually matters",
    body: "ActionOS strips the noise, names the constraints and commits to a sequence with a definition of done.",
  },
  {
    step: "03",
    title: "You execute, it tracks the outcome",
    body: "Execution mode, blocker support, evidence and outcomes — not a task counter that celebrates nothing.",
  },
];

const NOT = [
  "Not another chatbot",
  "Not another notes app",
  "Not another task manager",
  "Not another dashboard of metrics",
];

const LOOP = [
  "Goal",
  "Context",
  "Information",
  "Decision",
  "Next action",
  "Execution",
  "Evidence",
  "Outcome",
];

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5">
          <Link to="/" className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-signal" />
            <span className="font-mono text-sm tracking-widest uppercase">ActionOS</span>
          </Link>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link to="/app">Explore demo</Link>
            </Button>
            <Button asChild size="sm" className="bg-signal text-signal-foreground hover:opacity-90">
              <Link to="/start">Get started</Link>
            </Button>
          </div>
        </div>
      </header>

      <main>
        <section className="grain border-b border-border">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:py-24">
            <div className="animate-rise">
              <p className="label-xs">Information → Decision → Action → Outcome</p>
              <h1 className="mt-5 text-4xl leading-[1.05] font-semibold sm:text-5xl lg:text-6xl">
                You don't need more information.
                <br />
                <span className="text-muted-foreground">
                  You need to know what to do next.
                </span>
              </h1>
              <p className="mt-6 max-w-xl text-base text-muted-foreground sm:text-lg">
                ActionOS turns messy information, goals, documents and decisions into clear actions
                — then helps you execute them.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button
                  asChild
                  size="lg"
                  className="bg-signal text-signal-foreground hover:opacity-90"
                >
                  <Link to="/start">
                    Turn My Goal Into Action <ArrowRight className="ml-1.5 size-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="border-border-strong">
                  <a href="#how">See How It Works</a>
                </Button>
              </div>
              <p className="mt-6 font-mono text-xs text-muted-foreground">
                No setup required — the demo workspace is fully explorable.
              </p>
            </div>
            <div className="animate-rise">
              <FlowVisual />
            </div>
          </div>
        </section>

        <section id="how" className="border-b border-border">
          <div className="mx-auto max-w-6xl px-5 py-16 lg:py-20">
            <p className="label-xs">How it works</p>
            <h2 className="mt-3 max-w-2xl text-2xl font-semibold sm:text-3xl">
              Stop collecting information. Start doing.
            </h2>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {HOW.map((item) => (
                <div key={item.step} className="panel panel-hover p-6 hover:border-border-strong">
                  <p className="font-mono text-xs text-signal">{item.step}</p>
                  <h3 className="mt-4 text-lg font-medium">{item.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-b border-border">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 lg:grid-cols-2 lg:py-20">
            <div>
              <p className="label-xs">The core loop</p>
              <h2 className="mt-3 text-2xl font-semibold sm:text-3xl">
                Every screen pushes you one step along it.
              </h2>
              <p className="mt-4 text-sm text-muted-foreground">
                Consumption feels like progress. It isn't. ActionOS closes the loop by demanding an
                output at each step — a decision, a shipped artefact, a documented outcome.
              </p>
              <div className="mt-6">
                <Chain items={LOOP} />
              </div>
            </div>
            <ul className="grid gap-3 self-start sm:grid-cols-2">
              {NOT.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 rounded-lg border border-border bg-surface p-4 text-sm"
                >
                  <Check className="mt-0.5 size-4 shrink-0 text-signal" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section>
          <div className="mx-auto max-w-3xl px-5 py-20 text-center">
            <h2 className="text-2xl font-semibold sm:text-3xl">
              What should you actually do today?
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Answer one question and ActionOS builds your plan, your day and your first action.
            </p>
            <Button
              asChild
              size="lg"
              className="mt-8 bg-signal text-signal-foreground hover:opacity-90"
            >
              <Link to="/start">
                Turn My Goal Into Action <ArrowRight className="ml-1.5 size-4" />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-8 text-xs text-muted-foreground sm:flex-row sm:justify-between">
          <span className="font-mono tracking-widest uppercase">ActionOS</span>
          <span>An execution layer between your information and your actions.</span>
        </div>
      </footer>
    </div>
  );
}
