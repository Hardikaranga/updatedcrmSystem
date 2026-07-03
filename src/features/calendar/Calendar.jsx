import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { CalendarPlus, Pencil, Clock, Inbox } from "lucide-react";

import eventsSeed from "../../data/calendarEvents.json";
import { candidatesById, nextId } from "../../lib/lookups";

import PageHeader from "../../components/common/PageHeader";
import TableToolbar from "../../components/common/TableToolbar";
import DataTable from "../../components/common/DataTable";
import EmptyState from "../../components/common/EmptyState";
import RowActions from "../../components/common/RowActions";
import { Card } from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Avatar from "../../components/ui/Avatar";
import Select from "../../components/ui/Select";
import Input from "../../components/ui/Input";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";

const candidatesData = Object.values(candidatesById);

const TYPE_OPTIONS = ["interview", "deadline", "onboarding", "meeting"].map((s) => ({ value: s, label: s[0].toUpperCase() + s.slice(1) }));
const TYPE_TONE = { interview: "primary", deadline: "danger", onboarding: "success", meeting: "info" };

function splitDateTime(iso) {
  if (!iso) return { date: "", time: "" };
  const [date, time] = iso.split("T");
  return { date, time: time ? time.slice(0, 5) : "" };
}
function joinDateTime(date, time) {
  if (!date) return "";
  return `${date}T${time || "00:00"}:00`;
}

function EventFormModal({ open, onClose, onSubmit, initialValues, mode }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ values: initialValues });

  const submit = (values) => {
    onSubmit({
      title: values.title,
      type: values.type,
      candidateId: values.candidateId || null,
      start: joinDateTime(values.startDate, values.startTime),
      end: joinDateTime(values.endDate || values.startDate, values.endTime),
    });
    reset();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === "edit" ? "Edit Event" : "Add Event"}
      description={mode === "edit" ? "Update this calendar event." : "Add a new event to your recruitment calendar."}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button icon={mode === "edit" ? Pencil : CalendarPlus} onClick={handleSubmit(submit)}>
            {mode === "edit" ? "Save changes" : "Add Event"}
          </Button>
        </>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit(submit)} noValidate>
        <Input label="Title" required error={errors.title?.message} {...register("title", { required: "Required" })} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select label="Type" required options={TYPE_OPTIONS} error={errors.type?.message} {...register("type", { required: "Required" })} />
          <Select
            label="Related candidate"
            placeholder="None"
            options={candidatesData.map((c) => ({ value: c.id, label: c.name }))}
            {...register("candidateId")}
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Start date" type="date" required error={errors.startDate?.message} {...register("startDate", { required: "Required" })} />
          <Input label="Start time" type="time" required error={errors.startTime?.message} {...register("startTime", { required: "Required" })} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="End date" type="date" {...register("endDate")} />
          <Input label="End time" type="time" {...register("endTime")} />
        </div>
      </form>
    </Modal>
  );
}

function EventDetailModal({ open, onClose, event }) {
  if (!event) return null;
  const candidate = event.candidateId ? candidatesById[event.candidateId] : null;
  const start = splitDateTime(event.start);
  const end = splitDateTime(event.end);

  return (
    <Modal open={open} onClose={onClose} title={event.title} size="md">
      <div className="space-y-5">
        <div className="flex items-center justify-between rounded-xl border border-border bg-gray-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div className="flex items-center gap-3">
            {candidate ? (
              <>
                <Avatar src={candidate.avatar} name={candidate.name} size="lg" className="h-12 w-12" />
                <div>
                  <p className="text-sm font-semibold text-ink dark:text-slate-100">{candidate.name}</p>
                  <p className="text-xs text-muted">{candidate.currentTitle}</p>
                </div>
              </>
            ) : (
              <p className="text-sm font-semibold text-ink dark:text-slate-100">General event</p>
            )}
          </div>
          <Badge tone={TYPE_TONE[event.type] || "default"}>{event.type}</Badge>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-border p-3 dark:border-slate-800">
            <p className="inline-flex items-center gap-1 text-[11px] text-muted"><Clock className="h-3 w-3" /> Starts</p>
            <p className="mt-0.5 text-sm font-medium text-ink dark:text-slate-100">{start.date} · {start.time}</p>
          </div>
          <div className="rounded-lg border border-border p-3 dark:border-slate-800">
            <p className="inline-flex items-center gap-1 text-[11px] text-muted"><Clock className="h-3 w-3" /> Ends</p>
            <p className="mt-0.5 text-sm font-medium text-ink dark:text-slate-100">{end.date} · {end.time}</p>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default function CalendarPage() {
  const [events, setEvents] = useState(eventsSeed);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");

  const [viewEvent, setViewEvent] = useState(null);
  const [formModal, setFormModal] = useState({ open: false, mode: "add", event: null });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((e) => {
      const matchesSearch = !q || e.title.toLowerCase().includes(q);
      const matchesType = !typeFilter || e.type === typeFilter;
      return matchesSearch && matchesType;
    });
  }, [events, search, typeFilter]);

  const openAdd = () => setFormModal({ open: true, mode: "add", event: null });
  const openEdit = (event) => setFormModal({ open: true, mode: "edit", event });
  const closeForm = () => setFormModal({ open: false, mode: "add", event: null });

  const handleFormSubmit = (values) => {
    if (formModal.mode === "edit") {
      setEvents((prev) => prev.map((e) => (e.id === formModal.event.id ? { ...e, ...values } : e)));
      toast.success("Event updated");
    } else {
      const newEvent = { id: nextId(events, "e"), ...values };
      setEvents((prev) => [newEvent, ...prev]);
      toast.success("Event added");
    }
    closeForm();
  };

  const confirmDelete = () => {
    setEvents((prev) => prev.filter((e) => e.id !== deleteTarget.id));
    toast.success("Event deleted");
    setDeleteTarget(null);
  };

  const columns = useMemo(
    () => [
      {
        id: "title",
        header: "Event",
        accessorKey: "title",
        cell: ({ row }) => {
          const candidate = row.original.candidateId ? candidatesById[row.original.candidateId] : null;
          return (
            <div className="flex items-center gap-3">
              <Avatar src={candidate?.avatar} name={candidate?.name || row.original.title} size="md" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink dark:text-slate-100">{row.original.title}</p>
              </div>
            </div>
          );
        },
      },
      {
        id: "start",
        header: "Date & Time",
        accessorKey: "start",
        cell: ({ row }) => {
          const s = splitDateTime(row.original.start);
          return (
            <div>
              <p className="text-sm text-ink dark:text-slate-100">{s.date}</p>
              <p className="text-xs text-muted">{s.time}</p>
            </div>
          );
        },
      },
      {
        id: "type",
        header: "Type",
        accessorKey: "type",
        cell: ({ getValue }) => <Badge tone={TYPE_TONE[getValue()] || "default"}>{getValue()}</Badge>,
      },
      {
        id: "actions",
        header: "Actions",
        enableSorting: false,
        cell: ({ row }) => (
          <RowActions
            onView={() => setViewEvent(row.original)}
            onEdit={() => openEdit(row.original)}
            onDelete={() => setDeleteTarget(row.original)}
          />
        ),
      },
    ],
    []
  );

  return (
    <div>
      <PageHeader
        title="Calendar"
        subtitle="All your interviews, deadlines, and hiring events in one place"
        actions={
          <Button icon={CalendarPlus} onClick={openAdd}>
            Add Event
          </Button>
        }
      />

      <Card>
        <TableToolbar search={search} onSearchChange={setSearch} placeholder="Search events...">
          <Select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} placeholder="All types" options={TYPE_OPTIONS} containerClassName="w-40" />
        </TableToolbar>

        {events.length === 0 ? (
          <EmptyState icon={Inbox} title="No events yet" description="Add an event to your calendar." actionLabel="Add Event" onAction={openAdd} />
        ) : (
          <DataTable
            columns={columns}
            data={filtered}
            emptyTitle="No events match your filters"
            emptyDescription="Try a different search term or clear your filters."
            pageSize={6}
          />
        )}
      </Card>

      <EventFormModal
        open={formModal.open}
        mode={formModal.mode}
        initialValues={
          formModal.mode === "edit" && formModal.event
            ? {
                title: formModal.event.title,
                type: formModal.event.type,
                candidateId: formModal.event.candidateId || "",
                startDate: splitDateTime(formModal.event.start).date,
                startTime: splitDateTime(formModal.event.start).time,
                endDate: splitDateTime(formModal.event.end).date,
                endTime: splitDateTime(formModal.event.end).time,
              }
            : { title: "", type: "meeting", candidateId: "", startDate: "", startTime: "", endDate: "", endTime: "" }
        }
        onClose={closeForm}
        onSubmit={handleFormSubmit}
      />

      <EventDetailModal open={!!viewEvent} onClose={() => setViewEvent(null)} event={viewEvent} />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete this event?"
        description={`This will permanently remove "${deleteTarget?.title}" from your calendar. This action cannot be undone.`}
        confirmLabel="Delete Event"
      />
    </div>
  );
}
