import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

interface PanelProps {
  title: string;
  icon?: LucideIcon;
  action?: ReactNode;
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
}

// The soft paper card every Home widget sits in, with a small caps heading.
export function Panel({
  title,
  icon: Icon,
  action,
  className = "",
  bodyClassName = "",
  children,
}: PanelProps) {
  const id = `panel-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <section
      aria-labelledby={id}
      className={`rounded-2xl border border-border/60 bg-background/85 p-4 shadow-[var(--shadow-soft)] ${className}`}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2
          id={id}
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-cocoa/75"
        >
          {Icon && <Icon className="h-3.5 w-3.5 text-caramel" aria-hidden="true" />}
          {title}
        </h2>
        {action}
      </div>
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}
