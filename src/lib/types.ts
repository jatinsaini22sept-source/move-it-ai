export type TaskStatus = "todo" | "done" | "blocked" | "skipped";

export type ProjectState =
  | "IDEA"
  | "PLANNING"
  | "BUILDING"
  | "BLOCKED"
  | "SHIPPED"
  | "ITERATING"
  | "COMPLETED";

export interface Task {
  id: string;
  title: string;
  why: string;
  minutes: number;
  dod: string;
  status: TaskStatus;
  projectId?: string | undefined;
  blocker?: string | undefined;
  today?: boolean | undefined;
}

export interface Milestone {
  id: string;
  title: string;
  done: boolean;
}

export interface Project {
  id: string;
  name: string;
  objective: string;
  why: string;
  deadline: string;
  state: ProjectState;
  milestones: Milestone[];
}

export interface DecisionOption {
  name: string;
  impact: number;
  effort: number;
  risk: number;
  reversible: boolean;
  note: string;
}

export interface Decision {
  id: string;
  question: string;
  options: DecisionOption[];
  recommendation: string;
  reasoning: string[];
  confidence: number;
  uncertainty: string;
  createdAt: string;
}

export interface Evidence {
  id: string;
  taskTitle: string;
  type: "github" | "deploy" | "document" | "screenshot" | "result" | "note";
  value: string;
  date: string;
}

export interface Outcome {
  id: string;
  label: string;
  detail: string;
  date: string;
}

export interface PhaseStep {
  title: string;
  detail: string;
}

export interface Phase {
  title: string;
  window: string;
  steps: PhaseStep[];
}

export interface WorkflowNode {
  id: string;
  title: string;
  objective: string;
  tasks: string[];
  deadline: string;
  completion: string;
  status: "done" | "active" | "next";
}

export interface Plan {
  objective: string;
  constraints: string[];
  matters: string[];
  phases: Phase[];
  firstActions: Task[];
  firstDod: string;
}

export interface AppState {
  name: string;
  objective: string;
  constraints: string[];
  matters: string[];
  phases: Phase[];
  tasks: Task[];
  projects: Project[];
  decisions: Decision[];
  evidence: Evidence[];
  outcomes: Outcome[];
  workflow: WorkflowNode[];
  streak: number;
  plannedThisWeek: number;
  onboarded: boolean;
  demo: boolean;
}
