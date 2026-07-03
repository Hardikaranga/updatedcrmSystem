import { Eye, Pencil, Trash2 } from "lucide-react";

export default function RowActions({ onView, onEdit, onDelete }) {
  return (
    <div className="flex items-center gap-1">
      {onView && (
        <button
          onClick={onView}
          title="View"
          className="rounded-lg p-2 text-muted hover:bg-primary-50 hover:text-primary-700 dark:hover:bg-primary-950/40"
        >
          <Eye className="h-4 w-4" />
        </button>
      )}
      {onEdit && (
        <button
          onClick={onEdit}
          title="Edit"
          className="rounded-lg p-2 text-muted hover:bg-amber-50 hover:text-warning dark:hover:bg-amber-950/30"
        >
          <Pencil className="h-4 w-4" />
        </button>
      )}
      {onDelete && (
        <button
          onClick={onDelete}
          title="Delete"
          className="rounded-lg p-2 text-muted hover:bg-red-50 hover:text-danger dark:hover:bg-red-950/30"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
