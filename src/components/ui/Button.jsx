import clsx from "clsx";
import { Loader2 } from "lucide-react";

const variants = {
  primary: "bg-primary text-white hover:bg-primary-800 focus-visible:ring-primary-300 disabled:bg-primary-300",
  secondary:
    "bg-white text-ink border border-border hover:bg-gray-50 focus-visible:ring-primary-200 dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700 dark:hover:bg-slate-800",
  danger: "bg-danger text-white hover:bg-red-600 focus-visible:ring-red-300",
  ghost: "bg-transparent text-muted hover:bg-gray-100 hover:text-ink focus-visible:ring-primary-200 dark:hover:bg-slate-800 dark:hover:text-slate-100",
  outline:
    "bg-transparent text-primary border border-primary-200 hover:bg-primary-50 focus-visible:ring-primary-200 dark:border-primary-800 dark:text-primary-300 dark:hover:bg-primary-950/40",
};

const sizes = {
  sm: "h-8 px-3 text-xs gap-1.5",
  md: "h-10 px-4 text-sm gap-2",
  lg: "h-11 px-5 text-sm gap-2",
  icon: "h-9 w-9 p-0",
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  className,
  loading = false,
  disabled = false,
  icon: Icon,
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={clsx(
        "inline-flex items-center justify-center rounded-lg font-medium transition-colors duration-150",
        "focus-visible:outline-none focus-visible:ring-4",
        "disabled:cursor-not-allowed disabled:opacity-60",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        Icon && <Icon className="h-4 w-4 shrink-0" />
      )}
      {children}
    </button>
  );
}
