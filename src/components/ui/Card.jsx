import clsx from "clsx";

export function Card({ children, className, ...props }) {
  return (
    <div
      className={clsx("rounded-xl border border-border bg-card shadow-card dark:border-slate-800 dark:bg-slate-900", className)}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action, className }) {
  return (
    <div className={clsx("flex items-start justify-between gap-4 border-b border-border px-5 py-4 dark:border-slate-800", className)}>
      <div>
        <h3 className="text-sm font-semibold text-ink dark:text-slate-100">{title}</h3>
        {subtitle && <p className="mt-0.5 text-xs text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function CardBody({ children, className }) {
  return <div className={clsx("p-5", className)}>{children}</div>;
}
