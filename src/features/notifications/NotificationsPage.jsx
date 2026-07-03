import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Bell, CalendarClock, FileSignature, ClipboardList, Briefcase, Check, Trash2, CheckCheck } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import PageHeader from "../../components/common/PageHeader";
import { Card } from "../../components/ui/Card";
import EmptyState from "../../components/common/EmptyState";
import Spinner from "../../components/common/Spinner";
import Button from "../../components/ui/Button";
import {
  fetchNotifications,
  markAsRead,
  markAllAsRead,
  removeNotification,
} from "./notificationsSlice";

const ICONS = {
  interview: CalendarClock,
  offer: FileSignature,
  application: ClipboardList,
  job: Briefcase,
};

export default function NotificationsPage() {
  const dispatch = useDispatch();
  const { items, status } = useSelector((state) => state.notifications);

  useEffect(() => {
    if (status === "idle") dispatch(fetchNotifications());
  }, [status, dispatch]);

  const unreadCount = items.filter((n) => !n.read).length;

  return (
    <div>
      <PageHeader
        title="Notifications"
        subtitle={unreadCount > 0 ? `You have ${unreadCount} unread notifications` : "You're all caught up"}
        actions={
          unreadCount > 0 && (
            <Button variant="secondary" size="sm" icon={CheckCheck} onClick={() => dispatch(markAllAsRead())}>
              Mark all as read
            </Button>
          )
        }
      />

      <Card>
        {status === "loading" ? (
          <Spinner label="Loading notifications..." className="py-16" />
        ) : items.length === 0 ? (
          <EmptyState icon={Bell} title="No notifications" description="You'll see updates about candidates, interviews, and offers here." />
        ) : (
          <div className="divide-y divide-border dark:divide-slate-800">
            {items.map((n) => {
              const Icon = ICONS[n.type] || Bell;
              return (
                <div
                  key={n.id}
                  className={`flex items-start gap-4 px-5 py-4 ${!n.read ? "bg-primary-50/30 dark:bg-primary-950/20" : ""}`}
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-100 text-primary-700 dark:bg-primary-950/50 dark:text-primary-300">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-ink dark:text-slate-100">{n.title}</p>
                      {!n.read && <span className="h-1.5 w-1.5 rounded-full bg-primary" />}
                    </div>
                    <p className="mt-0.5 text-sm text-muted">{n.message}</p>
                    <p className="mt-1 text-xs text-muted/70">
                      {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    {!n.read && (
                      <button
                        onClick={() => dispatch(markAsRead(n.id))}
                        title="Mark as read"
                        className="rounded-lg p-2 text-muted hover:bg-gray-100 hover:text-primary dark:hover:bg-slate-800"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      onClick={() => dispatch(removeNotification(n.id))}
                      title="Remove"
                      className="rounded-lg p-2 text-muted hover:bg-red-50 hover:text-danger dark:hover:bg-red-950/40"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
