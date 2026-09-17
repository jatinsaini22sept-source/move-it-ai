import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { fallbackPlan } from "./plan-fallback";
import type { Decision, DecisionOption, Plan, Task } from "./types";

const uid = () => Math.random().toString(36).slice(2, 10);

/* ---------------------------------- goal → plan --------------------------------- */

const PlanInput = z.object({
  objective: z.string().min(1).max(2000),
  deadline: z.string().max(200).optional(),
  hours: z.string().max(200).optional(),
  level: z.string().max(500).optional(),
  blocker: z.string().max(1000).optional(),
  material: z.string().max(20000).optional(),
});

export const generatePlan = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => PlanInput.parse(input))
  .handler(async ({ data }): Promise<{ plan: Plan; degraded: boolean; message?: string }> => {
    const { aiJson, VOICE } = await import("./ai.server");

    const result = await aiJson<{
      objective: string;
      constraints: string[];
      matters: string[];
      phases: { title: string; window: string; steps: { title: string; detail: string }[] }[];
      firstActions: { title: string; why: string; minutes: number; dod: string }[];
      firstDod: string;
    }>(
      `${VOICE}
You perform GOAL UNDERSTANDING and ACTION PLANNING.
Return JSON: { objective, constraints[3-4 short strings], matters[4-7 short strings of what actually moves the goal],
phases[4-5 objects: {title, window like "Phase 1" or "Week 1-2", steps[1-2 {title, detail}]}],
firstActions[3-4 {title, why, minutes, dod}] for the user's very next session, firstDod }.
Each step detail must chain concrete outputs with "→".`,
      JSON.stringify({
        goal: data.objective,
        deadline: data.deadline,
        timePerDay: data.hours,
        currentLevel: data.level,
        currentBlocker: data.blocker,
        material: data.material?.slice(0, 12000),
      }),
    );

    if (!result.data) {
      return {
        plan: fallbackPlan(data),
        degraded: true,
        message: result.message ?? "Generated a baseline plan without AI.",
      };
    }

    const d = result.data;
    const plan: Plan = {
      objective: d.objective || data.objective,
      constraints: (d.constraints ?? []).slice(0, 5),
      matters: (d.matters ?? []).slice(0, 8),
      phases: (d.phases ?? []).slice(0, 6).map((p) => ({
        title: p.title,
        window: p.window,
        steps: (p.steps ?? []).slice(0, 3),
      })),
      firstActions: (d.firstActions ?? []).slice(0, 4).map<Task>((t) => ({
        id: uid(),
        title: t.title,
        why: t.why,
        minutes: Math.max(10, Math.min(120, Number(t.minutes) || 30)),
        dod: t.dod,
        status: "todo",
        today: true,
      })),
      firstDod: d.firstDod ?? "",
    };

    if (plan.phases.length === 0 || plan.firstActions.length === 0) {
      return { plan: fallbackPlan(data), degraded: true, message: "Used a baseline plan." };
    }
    return { plan, degraded: false };
  });

/* --------------------------------- today's mission ------------------------------- */

const TodayInput = z.object({
  objective: z.string().max(500),
  minutes: z.number().min(15).max(720),
  open: z.array(z.string().max(300)).max(30),
  blockers: z.array(z.string().max(300)).max(10),
});

export const generateToday = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => TodayInput.parse(input))
  .handler(async ({ data }) => {
    const { aiJson, VOICE } = await import("./ai.server");
    const result = await aiJson<{
      leverage: string;
      tasks: { title: string; why: string; minutes: number; dod: string }[];
    }>(
      `${VOICE}
You do EXECUTION SEQUENCING. Given the objective, open work and the available minutes, return JSON:
{ leverage: the single highest-leverage action today (one sentence),
tasks: 3-4 {title, why, minutes, dod} whose minutes sum to at most the available time }`,
      JSON.stringify(data),
    );

    if (!result.data) return { degraded: true, message: result.message, leverage: null, tasks: [] };
    return {
      degraded: false,
      leverage: result.data.leverage,
      tasks: (result.data.tasks ?? []).slice(0, 4).map<Task>((t) => ({
        id: uid(),
        title: t.title,
        why: t.why,
        minutes: Math.max(10, Math.min(180, Number(t.minutes) || 30)),
        dod: t.dod,
        status: "todo",
        today: true,
      })),
    };
  });

/* ---------------------------------- decisions ----------------------------------- */

const DecisionInput = z.object({
  question: z.string().min(4).max(2000),
  objective: z.string().max(500).optional(),
  constraints: z.string().max(1000).optional(),
});

export const analyzeDecision = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => DecisionInput.parse(input))
  .handler(async ({ data }) => {
    const { aiJson, VOICE } = await import("./ai.server");
    const result = await aiJson<{
      options: DecisionOption[];
      recommendation: string;
      reasoning: string[];
      confidence: number;
      uncertainty: string;
    }>(
      `${VOICE}
You do DECISION ANALYSIS. Score each option on impact, effort and risk from 1-10, mark reversibility,
and give one short note per option. Then recommend the next action.
You do NOT know the objectively correct answer — state your uncertainty and what would change your mind.
Return JSON: { options[2-5 {name, impact, effort, risk, reversible, note}], recommendation,
reasoning[2-4 strings], confidence (0-100 integer), uncertainty }`,
      JSON.stringify(data),
    );

    if (!result.data) return { degraded: true, message: result.message, decision: null };

    const decision: Decision = {
      id: uid(),
      question: data.question,
      options: (result.data.options ?? []).slice(0, 5).map((o) => ({
        name: o.name,
        impact: Number(o.impact) || 5,
        effort: Number(o.effort) || 5,
        risk: Number(o.risk) || 5,
        reversible: Boolean(o.reversible),
        note: o.note ?? "",
      })),
      recommendation: result.data.recommendation ?? "",
      reasoning: (result.data.reasoning ?? []).slice(0, 5),
      confidence: Math.max(0, Math.min(100, Math.round(Number(result.data.confidence) || 50))),
      uncertainty: result.data.uncertainty ?? "",
      createdAt: new Date().toISOString().slice(0, 10),
    };
    return { degraded: false, decision };
  });

/* ------------------------------ information → action ---------------------------- */

const DropInput = z.object({
  content: z.string().min(10).max(40000),
  mode: z.enum(["summary", "decisions", "tasks", "roadmap", "checklist", "today"]),
  objective: z.string().max(500).optional(),
});

export const processDrop = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => DropInput.parse(input))
  .handler(async ({ data }) => {
    const { aiJson, VOICE } = await import("./ai.server");
    const modeBrief: Record<string, string> = {
      summary: "Compress it to what changes a decision. Skip everything that changes nothing.",
      decisions: "Extract the decisions hidden in this material, each with its trade-off.",
      tasks: "Extract concrete tasks with definitions of done.",
      roadmap: "Turn it into an ordered roadmap of phases.",
      checklist: "Turn it into a verifiable checklist.",
      today: "Turn it into what the user should do in the next 2 hours.",
    };

    const result = await aiJson<{
      headline: string;
      points: string[];
      actions: { title: string; why: string; minutes: number; dod: string }[];
      nextQuestion: string;
    }>(
      `${VOICE}
You do INFORMATION EXTRACTION. ${modeBrief[data.mode]}
Never stop at summarising: always answer "what should happen next".
Return JSON: { headline, points[3-7 strings], actions[2-4 {title, why, minutes, dod}], nextQuestion }`,
      JSON.stringify({ objective: data.objective, material: data.content.slice(0, 24000) }),
    );

    if (!result.data) return { degraded: true, message: result.message, output: null };
    return {
      degraded: false,
      output: {
        headline: result.data.headline ?? "",
        points: (result.data.points ?? []).slice(0, 8),
        nextQuestion: result.data.nextQuestion ?? "",
        actions: (result.data.actions ?? []).slice(0, 4).map<Task>((t) => ({
          id: uid(),
          title: t.title,
          why: t.why,
          minutes: Math.max(10, Math.min(180, Number(t.minutes) || 30)),
          dod: t.dod,
          status: "todo",
        })),
      },
    };
  });

/* ----------------------------------- unblock ------------------------------------ */

const UnblockInput = z.object({
  task: z.string().max(500),
  dod: z.string().max(500).optional(),
  blocker: z.string().min(3).max(2000),
});

export const unblock = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => UnblockInput.parse(input))
  .handler(async ({ data }) => {
    const { aiJson, VOICE } = await import("./ai.server");
    const result = await aiJson<{
      reframe: string;
      explanation: string;
      steps: string[];
      resumeIn: string;
    }>(
      `${VOICE}
You do EXECUTION ASSISTANCE. The user is blocked mid-task. Do NOT send them into a course or a long tutorial.
Give the smallest explanation that unblocks this exact task, then the steps to resume.
Return JSON: { reframe (one sentence naming the real blocker), explanation (max 120 words),
steps[2-4 imperative steps], resumeIn (e.g. "5 minutes") }`,
      JSON.stringify(data),
    );
    if (!result.data) return { degraded: true, message: result.message, help: null };
    return { degraded: false, help: result.data };
  });

/* ----------------------------------- copilot ------------------------------------ */

const CopilotInput = z.object({
  message: z.string().min(1).max(4000),
  context: z.object({
    objective: z.string().max(500),
    constraints: z.array(z.string().max(200)).max(6),
    openTasks: z.array(z.string().max(300)).max(20),
    blockers: z.array(z.string().max(300)).max(10),
    recentOutcomes: z.array(z.string().max(300)).max(10),
  }),
  history: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(4000) }))
    .max(20)
    .optional(),
});

export const askCopilot = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => CopilotInput.parse(input))
  .handler(async ({ data }) => {
    const { aiJson, VOICE } = await import("./ai.server");
    const result = await aiJson<{
      reply: string;
      action: { title: string; why: string; minutes: number; dod: string } | null;
    }>(
      `${VOICE}
You are the ActionOS Copilot. You know the user's goal, tasks, blockers and outcomes.
Always move the user from consumption toward execution. Keep the reply under 90 words.
If a next action is warranted, return it; otherwise action = null.
Return JSON: { reply, action: {title, why, minutes, dod} | null }`,
      JSON.stringify({
        context: data.context,
        history: data.history ?? [],
        message: data.message,
      }),
    );
    if (!result.data) return { degraded: true, message: result.message, reply: null, action: null };
    const a = result.data.action;
    return {
      degraded: false,
      reply: result.data.reply,
      action: a
        ? ({
            id: uid(),
            title: a.title,
            why: a.why,
            minutes: Math.max(10, Math.min(180, Number(a.minutes) || 30)),
            dod: a.dod,
            status: "todo",
            today: true,
          } satisfies Task)
        : null,
    };
  });

/* -------------------------------- weekly strategy ------------------------------- */

const ReviewInput = z.object({
  objective: z.string().max(500),
  planned: z.number(),
  completed: z.number(),
  shipped: z.array(z.string().max(300)).max(20),
  blockers: z.array(z.string().max(300)).max(20),
});

export const weeklyStrategy = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => ReviewInput.parse(input))
  .handler(async ({ data }) => {
    const { aiJson, VOICE } = await import("./ai.server");
    const result = await aiJson<{
      moved: string;
      stop: string;
      priorities: { title: string; reason: string }[];
    }>(
      `${VOICE}
You do REFLECTION and OUTCOME ANALYSIS. Identify what actually moved the goal forward,
name one thing to stop doing (only if justified), and set at most 3 priorities for next week.
Direct but never shaming. Return JSON: { moved, stop, priorities[<=3 {title, reason}] }`,
      JSON.stringify(data),
    );
    if (!result.data) return { degraded: true, message: result.message, strategy: null };
    return {
      degraded: false,
      strategy: { ...result.data, priorities: (result.data.priorities ?? []).slice(0, 3) },
    };
  });
