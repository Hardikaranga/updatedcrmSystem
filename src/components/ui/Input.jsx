import { forwardRef, useState } from "react";
import clsx from "clsx";
import { Eye, EyeOff } from "lucide-react";

const Input = forwardRef(
  ({ label, error, hint, icon: Icon, type = "text", className, containerClassName, required, ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === "password";
    const resolvedType = isPassword ? (showPassword ? "text" : "password") : type;

    return (
      <div className={clsx("w-full", containerClassName)}>
        {label && (
          <label className="mb-1.5 block text-sm font-medium text-ink dark:text-slate-200">
            {label}
            {required && <span className="text-danger"> *</span>}
          </label>
        )}
        <div className="relative">
          {Icon && (
            <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          )}
          <input
            ref={ref}
            type={resolvedType}
            className={clsx(
              "h-10 w-full rounded-lg border bg-white px-3 text-sm text-ink placeholder:text-muted/70",
              "dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500",
              "transition-shadow duration-150 focus:outline-none focus:ring-4",
              Icon && "pl-9",
              isPassword && "pr-9",
              error
                ? "border-danger focus:ring-red-100 dark:border-red-500 dark:focus:ring-red-950/40"
                : "border-border focus:border-primary-400 focus:ring-primary-100 dark:border-slate-700 dark:focus:border-primary-500 dark:focus:ring-primary-950/40",
              className
            )}
            {...props}
          />
          {isPassword && (
            <button
              type="button"
              tabIndex={-1}
              onClick={() => setShowPassword((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink dark:hover:text-slate-100"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          )}
        </div>
        {error && <p className="mt-1.5 text-xs text-danger">{error}</p>}
        {!error && hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
      </div>
    );
  }
);

Input.displayName = "Input";
export default Input;
