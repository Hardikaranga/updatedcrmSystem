import { forwardRef } from "react";
import clsx from "clsx";

const Textarea = forwardRef(({ label, error, hint, required, className, containerClassName, rows = 4, ...props }, ref) => {
  return (
    <div className={clsx("w-full", containerClassName)}>
      {label && (
        <label className="mb-1.5 block text-sm font-medium text-ink dark:text-slate-200">
          {label}
          {required && <span className="text-danger"> *</span>}
        </label>
      )}
      <textarea
        ref={ref}
        rows={rows}
        className={clsx(
          "w-full rounded-lg border bg-white px-3 py-2 text-sm text-ink placeholder:text-muted/70 resize-none",
          "dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500",
          "focus:outline-none focus:ring-4",
          error ? "border-danger focus:ring-red-100 dark:border-red-500" : "border-border focus:border-primary-400 focus:ring-primary-100 dark:border-slate-700 dark:focus:border-primary-500 dark:focus:ring-primary-950/40",
          className
        )}
        {...props}
      />
      {error && <p className="mt-1.5 text-xs text-danger">{error}</p>}
      {!error && hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
    </div>
  );
});
Textarea.displayName = "Textarea";
export default Textarea;
