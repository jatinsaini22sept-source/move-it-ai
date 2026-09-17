import { AlertTriangle, ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="label-xs">{eyebrow}</p>
        <h1 className="mt-2 text-2xl font-semibold sm:text-3xl">{title}</h1>
        {description ? (
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </header>
  );
}

export function Panel({
  children,
  className,
  label,
}: {
  children: ReactNode;
  className?: string;
  label?: string;
}) {
  return (
    <section className={cn("panel p-5 sm:p-6", className)}>
      {label ? <p className="label-xs mb-4">{label}</p> : null}
      {children}
    </section>
  );
}

export function EmptyState({
  line,
  hint,
  action,
}: {
  line: string;
  hint?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-xl border border-dashed border-border-strong bg-surface/40 p-8">
      <div>
        <p className="text-base font-medium">{line}</p>
        {hint ? <p className="mt-1.5 text-sm text-muted-foreground">{hint}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function Degraded({ message }: { message?: string | null }) {
  if (!message) return null;
  return (
    <div className="flex items-start gap-2.5 rounded-lg border border-border-strong bg-surface-raised px-3.5 py-3 text-sm text-muted-foreground">
      <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warn" />
      <span>{message} Everything below still works — it just wasn't AI-generated.</span>
    </div>
  );
}

export function Stat({ value, label }: { value: ReactNode; label: string }) {
  return (
    <div>
      <p className="font-mono text-2xl tabular-nums">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

export function Chain({ items }: { items: string[] }) {
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 font-mono text-[11px] tracking-widest text-muted-foreground uppercase">
      {items.map((item, i) => (
        <span key={item} className="flex items-center gap-2">
          <span className={i === items.length - 1 ? "text-signal" : undefined}>{item}</span>
          {i < items.length - 1 ? <ArrowRight className="size-3 opacity-50" /> : null}
        </span>
      ))}
    </div>
  );
}
