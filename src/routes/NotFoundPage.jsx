import { Link } from "react-router-dom";
import { SearchX } from "lucide-react";
import Button from "../components/ui/Button";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-surface text-center px-6">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
        <SearchX className="h-6 w-6" />
      </div>
      <h1 className="text-lg font-semibold text-ink">Page not found</h1>
      <p className="max-w-sm text-sm text-muted">The page you're looking for doesn't exist or has been moved.</p>
      <Link to="/dashboard">
        <Button size="sm" className="mt-1">Back to dashboard</Button>
      </Link>
    </div>
  );
}
