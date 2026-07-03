import clsx from "clsx";

const tones = {
  default: "bg-gray-100 text-gray-700 dark:bg-slate-800 dark:text-slate-300",
  primary: "bg-primary-100 text-primary-800 dark:bg-primary-950/50 dark:text-primary-300",
  success: "bg-green-100 text-green-700 dark:bg-green-950/50 dark:text-green-400",
  warning: "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400",
  danger: "bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-400",
  info: "bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-400",
};

export default function Badge({ children, tone = "default", className, dot = false }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
        tones[tone],
        className
      )}
    >
      {dot && <span className={clsx("h-1.5 w-1.5 rounded-full", tones[tone].split(" ")[1]?.replace("text-", "bg-") || "bg-current")} />}
      {children}
    </span>
  );
}
