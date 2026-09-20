import { Link, Outlet, createFileRoute } from "@tanstack/react-router";
import {
  BarChart3,
  CalendarCheck,
  GitBranch,
  History,
  Inbox,
  LayoutDashboard,
  MessageSquare,
  Scale,
  Sun,
  Target,
} from "lucide-react";

import { useStore } from "@/lib/store";

export const Route = createFileRoute("/app")({
  component: AppLayout,
});

const NAV = [
  { to: "/app", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/app/today", label: "Today", icon: Sun, exact: false },
  { to: "/app/decide", label: "Decide", icon: Scale, exact: false },
  { to: "/app/drop", label: "Drop anything", icon: Inbox, exact: false },
  { to: "/app/workflow", label: "Workflow", icon: GitBranch, exact: false },
  { to: "/app/projects", label: "Projects", icon: Target, exact: false },
  { to: "/app/outcomes", label: "Outcomes", icon: BarChart3, exact: false },
  { to: "/app/review", label: "Weekly review", icon: CalendarCheck, exact: false },
  { to: "/app/record", label: "Execution record", icon: History, exact: false },
  { to: "/app/copilot", label: "Copilot", icon: MessageSquare, exact: false },
] as const;

function AppLayout() {
  const { state } = useStore();

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[248px_1fr]">
      <aside className="border-b border-border bg-sidebar lg:sticky lg:top-0 lg:h-screen lg:border-r lg:border-b-0">
        <div className="flex h-14 items-center justify-between px-5 lg:border-b lg:border-border">
          <Link to="/" className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-signal" />
            <span className="font-mono text-sm tracking-widest uppercase">ActionOS</span>
          </Link>
          {state.demo ? (
            <span className="rounded border border-border-strong px-1.5 py-0.5 font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
              Demo
            </span>
          ) : null}
        </div>

        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:py-4">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.exact }}
              activeProps={{ className: "bg-sidebar-accent text-foreground" }}
              inactiveProps={{ className: "text-muted-foreground hover:bg-sidebar-accent/60" }}
              className="flex shrink-0 items-center gap-2.5 rounded-md px-3 py-2 text-sm whitespace-nowrap transition-colors"
            >
              <item.icon className="size-4" />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden px-5 pb-6 lg:block">
          <p className="label-xs">Current objective</p>
          <p className="mt-2 text-sm leading-snug">{state.objective || "Not set yet"}</p>
          <Link
            to="/start"
            className="mt-3 inline-block font-mono text-[11px] tracking-widest text-signal uppercase hover:underline"
          >
            Change goal
          </Link>
        </div>
      </aside>

      <main className="min-w-0">
        <div className="mx-auto max-w-5xl px-5 py-8 sm:py-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
