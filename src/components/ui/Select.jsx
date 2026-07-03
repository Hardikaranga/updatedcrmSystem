import { forwardRef } from "react";
import clsx from "clsx";
import { ChevronDown } from "lucide-react";

const Select = forwardRef(({ label, error, hint, options = [], placeholder, required, className, containerClassName, ...props }, ref) => {
  return (
    <div className={clsx("w-full", containerClassName)}>
      {label && (
        <label className="mb-1.5 block text-sm font-medium text-ink dark:text-slate-200">
          {label}
          {required && <span className="text-danger"> *</span>}
        </label>
      )}
      <div className="relative">
        <select
          ref={ref}
          className={clsx(
            "h-10 w-full appearance-none rounded-lg border bg-white px-3 pr-9 text-sm text-ink",
            "dark:bg-slate-900 dark:text-slate-100",
            "focus:outline-none focus:ring-4",
            error ? "border-danger focus:ring-red-100 dark:border-red-500" : "border-border focus:border-primary-400 focus:ring-primary-100 dark:border-slate-700 dark:focus:border-primary-500 dark:focus:ring-primary-950/40",
            className
          )}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      </div>
      {error && <p className="mt-1.5 text-xs text-danger">{error}</p>}
      {!error && hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
    </div>
  );
});
Select.displayName = "Select";
export default Select;
