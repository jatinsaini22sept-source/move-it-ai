import type { Plan, Task } from "./types";

const uid = () => Math.random().toString(36).slice(2, 10);

/**
 * Deterministic planner used when the AI layer is unavailable.
 * Never returns vague tasks — every item names an output.
 */
export function fallbackPlan(input: {
  objective: string;
  deadline?: string | undefined;
  hours?: string | undefined;
  level?: string | undefined;
  material?: string | undefined;
}): Plan {
  const objective = input.objective.trim() || "Make measurable progress this week";
  const constraints = [
    input.deadline || "No deadline set",
    input.hours || "Time budget not set",
    input.level || "Starting level unknown",
  ].filter(Boolean);

  const matters = [
    "Fundamentals you can demonstrate, not fundamentals you have watched",
    "One visible artefact others can inspect",
    "Public proof of work updated every week",
    "A short feedback loop with a real person",
    "Consistent daily execution over intense weekends",
  ];

  const phases = [
    {
      title: "Foundations",
      window: "Phase 1",
      steps: [
        {
          title: "Set up the workspace and repository",
          detail: "Create the repo → first commit → daily log file",
        },
        {
          title: "Cover the core concepts by building",
          detail: "One concept → one tiny program → pushed the same day",
        },
      ],
    },
    {
      title: "Core skill reps",
      window: "Phase 2",
      steps: [
        {
          title: "Practise with volume, not variety",
          detail: "20 focused reps → log every mistake → repeat the mistakes",
        },
      ],
    },
    {
      title: "One serious artefact",
      window: "Phase 3",
      steps: [
        {
          title: "Build one project end to end",
          detail: "Smallest useful version → deploy → write the README",
        },
      ],
    },
    {
      title: "Proof and distribution",
      window: "Phase 4",
      steps: [
        {
          title: "Turn the work into evidence",
          detail: "Deployed link + repo + one written post explaining decisions",
        },
      ],
    },
    {
      title: "Outcome push",
      window: "Phase 5",
      steps: [
        {
          title: "Convert the work into results",
          detail: "Targeted outreach → track responses → adjust weekly",
        },
      ],
    },
  ];

  const firstActions: Task[] = [
    {
      id: uid(),
      title: "Create the repository and push the first commit",
      why: "Your execution record starts with a timestamp, not a plan.",
      minutes: 20,
      dod: "Repository exists publicly with one commit and a README stating the objective.",
      status: "todo",
      today: true,
    },
    {
      id: uid(),
      title: "Do the first real rep of the core skill",
      why: "Momentum comes from producing something today, however small.",
      minutes: 40,
      dod: "One working file or exercise committed, with a note on what was hard.",
      status: "todo",
      today: true,
    },
    {
      id: uid(),
      title: "Write down the single blocker you expect tomorrow",
      why: "Naming the obstacle in advance is how you stop losing days to it.",
      minutes: 15,
      dod: "One sentence describing tomorrow's likely blocker and the first step past it.",
      status: "todo",
      today: true,
    },
  ];

  return {
    objective,
    constraints,
    matters: input.material
      ? ["Only the parts of your material that produce an artefact", ...matters.slice(0, 4)]
      : matters,
    phases,
    firstActions,
    firstDod: "Repository exists + first commit pushed + one rep completed.",
  };
}
