import SearchInput from "./SearchInput";

export default function TableToolbar({ search, onSearchChange, placeholder, children }) {
  return (
    <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
      <SearchInput value={search} onChange={onSearchChange} placeholder={placeholder} className="sm:max-w-xs" />
      {children && <div className="flex flex-wrap gap-3">{children}</div>}
    </div>
  );
}
