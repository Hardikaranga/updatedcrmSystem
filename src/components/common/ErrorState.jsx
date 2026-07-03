import { AlertCircle } from "lucide-react";
import Button from "../ui/Button";

export default function ErrorState({ title = "Something went wrong", description, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-danger dark:bg-red-950/40">
        <AlertCircle className="h-6 w-6" />
      </div>
      <div>
        <h3 className="text-sm font-semibold text-ink dark:text-slate-100">{title}</h3>
        {description && <p className="mt-1 max-w-sm text-sm text-muted">{description}</p>}
      </div>
      {onRetry && (
        <Button size="sm" variant="secondary" onClick={onRetry} className="mt-1">
          Try again
        </Button>
      )}
    </div>
  );
}
