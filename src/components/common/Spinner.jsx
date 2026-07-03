import { Loader2 } from "lucide-react";
import clsx from "clsx";

export default function Spinner({ className, label }) {
  return (
    <div className={clsx("flex flex-col items-center justify-center gap-2 py-10 text-muted", className)}>
      <Loader2 className="h-6 w-6 animate-spin text-primary" />
      {label && <p className="text-sm">{label}</p>}
    </div>
  );
}
