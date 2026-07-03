import { useEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import { ChevronDown, Search, X, Check } from "lucide-react";

/**
 * A searchable dropdown ("combobox"). Unlike the native <Select>, this lets
 * the user type to filter a long list of options rather than scrolling
 * through a native <select>.
 *
 * value / onChange work with plain option values (like <Select>), so it can
 * be swapped in wherever a single-select filter or field is needed.
 */
export default function SearchableSelect({
  label,
  options = [],
  value,
  onChange,
  placeholder = "Search...",
  emptyMessage = "No matches found",
  containerClassName,
  className,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef(null);
  const inputRef = useRef(null);

  const selectedOption = useMemo(() => options.find((o) => o.value === value) || null, [options, value]);

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.label.toLowerCase().includes(q));
  }, [options, query]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
        setQuery("");
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const openDropdown = () => {
    setOpen(true);
    setQuery("");
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const selectOption = (optValue) => {
    onChange(optValue);
    setOpen(false);
    setQuery("");
  };

  const clearSelection = (e) => {
    e.stopPropagation();
    onChange("");
    setQuery("");
  };

  return (
    <div ref={rootRef} className={clsx("relative w-full", containerClassName)}>
      {label && <label className="mb-1.5 block text-sm font-medium text-ink dark:text-slate-200">{label}</label>}

      <button
        type="button"
        onClick={() => (open ? setOpen(false) : openDropdown())}
        className={clsx(
          "flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-border bg-white px-3 text-left text-sm",
          "dark:bg-slate-900 dark:border-slate-700",
          "focus:outline-none focus:ring-4 focus:ring-primary-100 dark:focus:ring-primary-950/40",
          open && "border-primary-400 ring-4 ring-primary-100 dark:border-primary-500 dark:ring-primary-950/40",
          className
        )}
      >
        <span className={clsx("truncate", selectedOption ? "text-ink dark:text-slate-100" : "text-muted/70")}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <span className="flex shrink-0 items-center gap-1">
          {selectedOption && (
            <X
              className="h-3.5 w-3.5 text-muted hover:text-ink dark:hover:text-slate-100"
              onClick={clearSelection}
            />
          )}
          <ChevronDown className="h-4 w-4 text-muted" />
        </span>
      </button>

      {open && (
        <div className="absolute z-20 mt-1.5 w-full overflow-hidden rounded-lg border border-border bg-white shadow-lg dark:bg-slate-900 dark:border-slate-700">
          <div className="relative border-b border-border p-2 dark:border-slate-700">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Type to search..."
              className="h-8 w-full rounded-md border-0 bg-gray-50 pl-7 pr-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary-100 dark:bg-slate-800 dark:text-slate-100 dark:focus:ring-primary-950/40"
            />
          </div>
          <ul className="max-h-56 overflow-y-auto py-1" role="listbox">
            {filteredOptions.length === 0 ? (
              <li className="px-3 py-2 text-sm text-muted">{emptyMessage}</li>
            ) : (
              filteredOptions.map((opt) => (
                <li key={opt.value}>
                  <button
                    type="button"
                    onClick={() => selectOption(opt.value)}
                    className={clsx(
                      "flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm hover:bg-primary-50 dark:hover:bg-slate-800",
                      opt.value === value ? "text-primary-700 font-medium dark:text-primary-400" : "text-ink dark:text-slate-100"
                    )}
                  >
                    <span className="truncate">{opt.label}</span>
                    {opt.value === value && <Check className="h-3.5 w-3.5 shrink-0" />}
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
