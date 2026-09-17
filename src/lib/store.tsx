import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { demoState } from "./demo-data";
import type { AppState, Decision, Evidence, Outcome, Plan, Project, Task } from "./types";

const KEY = "actionos.state.v1";

interface StoreValue {
  state: AppState;
  hydrated: boolean;
  update: (patch: Partial<AppState>) => void;
  applyPlan: (plan: Plan, name: string) => void;
  addTasks: (tasks: Task[], today?: boolean) => void;
  setTaskStatus: (id: string, status: Task["status"], blocker?: string) => void;
  addEvidence: (evidence: Evidence) => void;
  addOutcome: (outcome: Outcome) => void;
  addDecision: (decision: Decision) => void;
  updateProject: (id: string, patch: Partial<Project>) => void;
  updateWorkflowNode: (id: string, patch: Partial<AppState["workflow"][number]>) => void;
  resetToDemo: () => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(demoState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState({ ...demoState, ...(JSON.parse(raw) as AppState) });
    } catch {
      /* corrupted storage — keep the demo state */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage full or unavailable — in-memory only */
    }
  }, [state, hydrated]);

  const update = useCallback((patch: Partial<AppState>) => {
    setState((s) => ({ ...s, ...patch }));
  }, []);

  const value = useMemo<StoreValue>(
    () => ({
      state,
      hydrated,
      update,
      applyPlan: (plan, name) =>
        setState((s) => ({
          ...s,
          name: name || s.name,
          objective: plan.objective,
          constraints: plan.constraints,
          matters: plan.matters,
          phases: plan.phases,
          tasks: plan.firstActions,
          projects: [],
          decisions: [],
          evidence: [],
          outcomes: [],
          workflow: plan.phases.map((p, i) => ({
            id: `wf${i}`,
            title: p.title.toUpperCase(),
            objective: p.steps[0]?.title ?? p.title,
            tasks: p.steps.map((st) => st.title),
            deadline: p.window,
            completion: p.steps[0]?.detail ?? "",
            status: i === 0 ? "active" : "next",
          })),
          streak: 0,
          plannedThisWeek: plan.firstActions.length,
          onboarded: true,
          demo: false,
        })),
      addTasks: (tasks, today = false) =>
        setState((s) => ({
          ...s,
          tasks: [...tasks.map((t) => ({ ...t, today: today || t.today })), ...s.tasks],
          plannedThisWeek: s.plannedThisWeek + tasks.length,
        })),
      setTaskStatus: (id, status, blocker) =>
        setState((s) => ({
          ...s,
          tasks: s.tasks.map((t) => (t.id === id ? { ...t, status, blocker } : t)),
          streak: status === "done" ? s.streak : s.streak,
        })),
      addEvidence: (evidence) => setState((s) => ({ ...s, evidence: [evidence, ...s.evidence] })),
      addOutcome: (outcome) => setState((s) => ({ ...s, outcomes: [outcome, ...s.outcomes] })),
      addDecision: (decision) => setState((s) => ({ ...s, decisions: [decision, ...s.decisions] })),
      updateProject: (id, patch) =>
        setState((s) => ({
          ...s,
          projects: s.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
        })),
      updateWorkflowNode: (id, patch) =>
        setState((s) => ({
          ...s,
          workflow: s.workflow.map((n) => (n.id === id ? { ...n, ...patch } : n)),
        })),
      resetToDemo: () => setState({ ...demoState }),
    }),
    [state, hydrated, update],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}

export function useDerived() {
  const { state } = useStore();
  return useMemo(() => {
    const open = state.tasks.filter((t) => t.status === "todo");
    const today = open.filter((t) => t.today);
    const done = state.tasks.filter((t) => t.status === "done");
    const blocked = state.tasks.filter((t) => t.status === "blocked");
    return {
      open,
      today: today.length ? today : open.slice(0, 4),
      done,
      blocked,
      minutesToday: (today.length ? today : open.slice(0, 4)).reduce(
        (sum, t) => sum + t.minutes,
        0,
      ),
      leverage: (today[0] ?? open[0])?.title ?? null,
    };
  }, [state.tasks]);
}
