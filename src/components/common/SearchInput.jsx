import { Search, X } from "lucide-react";

export default function SearchInput({ value, onChange, placeholder = "Search...", className = "" }) {
  return (
    <div className={`relative ${className}`}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-10 w-full rounded-lg border border-border bg-white pl-9 pr-9 text-sm text-ink placeholder:text-muted/70 focus:border-primary-400 focus:outline-none focus:ring-4 focus:ring-primary-100 dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700 dark:placeholder:text-slate-500 dark:focus:border-primary-500 dark:focus:ring-primary-950/40"
      />
      {value && (
        <button
          onClick={() => onChange("")}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink dark:hover:text-slate-100"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
