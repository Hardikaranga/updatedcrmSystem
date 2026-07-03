import { Construction } from "lucide-react";
import PageHeader from "./PageHeader";
import { Card } from "../ui/Card";

export default function ComingSoonPage({ title }) {
  return (
    <div>
      <PageHeader title={title} subtitle="This module is coming up next." />
      <Card>
        <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
            <Construction className="h-6 w-6" />
          </div>
          <h3 className="text-sm font-semibold text-ink dark:text-slate-100">{title} is being built</h3>
          <p className="max-w-sm text-sm text-muted">
            This module will follow the same CRUD, search, filter, and pagination patterns as the
            rest of the app.
          </p>
        </div>
      </Card>
    </div>
  );
}
