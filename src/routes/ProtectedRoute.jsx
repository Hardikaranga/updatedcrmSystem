import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Spinner from "../components/common/Spinner";
import { ShieldAlert } from "lucide-react";
import Button from "../components/ui/Button";
import { Link } from "react-router-dom";

export default function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, isBootstrapping, role } = useAuth();
  const location = useLocation();

  if (isBootstrapping) {
    return (
      <div className="flex h-screen items-center justify-center bg-surface">
        <Spinner label="Restoring your session..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-3 bg-surface text-center px-6">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-danger">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h1 className="text-lg font-semibold text-ink">You don't have access to this page</h1>
        <p className="max-w-sm text-sm text-muted">
          This section is restricted to {allowedRoles.join(" / ")} roles. Contact your admin if you
          think this is a mistake.
        </p>
        <Button as={Link} onClick={() => window.history.back()} size="sm">
          Go back
        </Button>
      </div>
    );
  }

  return <Outlet />;
}
