import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { CalendarPlus, Pencil, Clock, Video, Link as LinkIcon, Users, Inbox } from "lucide-react";

import interviewsSeed from "../../data/interviews.json";
import jobsData from "../../data/jobs.json";
import { candidatesById, jobsById, nextId } from "../../lib/lookups";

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

const TYPE_OPTIONS = ["Video Call", "Phone Call", "In-person"].map((s) => ({ value: s, label: s }));
const STATUS_OPTIONS = ["Scheduled", "Completed", "Cancelled", "Rescheduled"].map((s) => ({ value: s, label: s }));
const STATUS_TONE = { Scheduled: "info", Completed: "success", Cancelled: "danger", Rescheduled: "warning" };

function InterviewFormModal({ open, onClose, onSubmit, initialValues, mode }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ values: initialValues });

  const submit = (values) => {
    onSubmit({
      ...values,
      duration: Number(values.duration) || 0,
      interviewers: typeof values.interviewers === "string" ? values.interviewers.split(",").map((s) => s.trim()).filter(Boolean) : values.interviewers,
    });
    reset();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={mode === "edit" ? "Edit Interview" : "Schedule Interview"}
      description={mode === "edit" ? "Update this interview's details." : "Schedule a new interview round for a candidate."}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button icon={mode === "edit" ? Pencil : CalendarPlus} onClick={handleSubmit(submit)}>
            {mode === "edit" ? "Save changes" : "Schedule Interview"}
          </Button>
        </>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit(submit)} noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            label="Candidate"
            required
            placeholder="Select a candidate"
            options={candidatesData.map((c) => ({ value: c.id, label: c.name }))}
            error={errors.candidateId?.message}
            {...register("candidateId", { required: "Required" })}
          />
          <Select
            label="Job opening"
            required
            placeholder="Select a job"
            options={jobsData.map((j) => ({ value: j.id, label: j.title }))}
            error={errors.jobId?.message}
            {...register("jobId", { required: "Required" })}
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Round name" placeholder="e.g. Technical Round 2" required error={errors.round?.message} {...register("round", { required: "Required" })} />
          <Select label="Interview type" required options={TYPE_OPTIONS} error={errors.type?.message} {...register("type", { required: "Required" })} />
        </div>
        <Input label="Interviewers" hint="Comma separated names" placeholder="Rohit Verma, Ananya Sharma" {...register("interviewers")} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input label="Date" type="date" required error={errors.date?.message} {...register("date", { required: "Required" })} />
          <Input label="Time" type="time" required error={errors.time?.message} {...register("time", { required: "Required" })} />
          <Input label="Duration (mins)" type="number" min="0" {...register("duration")} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select label="Status" required options={STATUS_OPTIONS} error={errors.status?.message} {...register("status", { required: "Required" })} />
          <Input label="Meeting link" placeholder="https://..." {...register("meetingLink")} />
        </div>
      </form>
    </Modal>
  );
}

function InterviewDetailModal({ open, onClose, interview }) {
  if (!interview) return null;
  const candidate = candidatesById[interview.candidateId];
  const job = jobsById[interview.jobId];

  return (
    <Modal open={open} onClose={onClose} title={interview.round} description={job?.title} size="md">
      <div className="space-y-5">
        <div className="flex items-center justify-between rounded-xl border border-border bg-gray-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div className="flex items-center gap-3">
            <Avatar src={candidate?.avatar} name={candidate?.name} size="lg" className="h-12 w-12" />
            <div>
              <p className="text-sm font-semibold text-ink dark:text-slate-100">{candidate?.name || "Unknown"}</p>
              <p className="text-xs text-muted">{candidate?.currentTitle}</p>
            </div>
          </div>
          <Badge tone={STATUS_TONE[interview.status] || "default"}>{interview.status}</Badge>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-border p-3 dark:border-slate-800">
            <p className="text-[11px] text-muted">Date</p>
            <p className="mt-0.5 text-sm font-medium text-ink dark:text-slate-100">{interview.date}</p>
          </div>
          <div className="rounded-lg border border-border p-3 dark:border-slate-800">
            <p className="inline-flex items-center gap-1 text-[11px] text-muted"><Clock className="h-3 w-3" /> Time</p>
            <p className="mt-0.5 text-sm font-medium text-ink dark:text-slate-100">{interview.time}</p>
          </div>
          <div className="rounded-lg border border-border p-3 dark:border-slate-800">
            <p className="text-[11px] text-muted">Duration</p>
            <p className="mt-0.5 text-sm font-medium text-ink dark:text-slate-100">{interview.duration} mins</p>
          </div>
        </div>

        <div className="rounded-lg border border-border p-3.5 dark:border-slate-800">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
            <Video className="h-3.5 w-3.5" /> Format
          </p>
          <p className="mt-1.5 text-sm text-ink dark:text-slate-100">{interview.type}</p>
        </div>

        <div className="rounded-lg border border-border p-3.5 dark:border-slate-800">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
            <Users className="h-3.5 w-3.5" /> Interviewers
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {(interview.interviewers || []).map((name) => (
              <Badge key={name} tone="default">{name}</Badge>
            ))}
          </div>
        </div>

        {interview.meetingLink && (
          <a
            href={interview.meetingLink}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 rounded-xl border border-dashed border-primary-200 bg-primary-50/50 p-4 text-sm font-medium text-primary-700 hover:bg-primary-100/60 dark:border-primary-900 dark:bg-primary-950/20 dark:text-primary-300"
          >
            <LinkIcon className="h-4 w-4" /> {interview.meetingLink}
          </a>
        )}
      </div>
    </Modal>
  );
}

export default function InterviewPage() {
  const [interviews, setInterviews] = useState(interviewsSeed);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [viewInterview, setViewInterview] = useState(null);
  const [formModal, setFormModal] = useState({ open: false, mode: "add", interview: null });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return interviews.filter((i) => {
      const candidate = candidatesById[i.candidateId];
      const matchesSearch = !q || candidate?.name?.toLowerCase().includes(q) || i.round?.toLowerCase().includes(q);
      const matchesStatus = !statusFilter || i.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [interviews, search, statusFilter]);

  const openAdd = () => setFormModal({ open: true, mode: "add", interview: null });
  const openEdit = (interview) => setFormModal({ open: true, mode: "edit", interview });
  const closeForm = () => setFormModal({ open: false, mode: "add", interview: null });

  const handleFormSubmit = (values) => {
    if (formModal.mode === "edit") {
      setInterviews((prev) => prev.map((i) => (i.id === formModal.interview.id ? { ...i, ...values } : i)));
      toast.success("Interview updated");
    } else {
      const newInterview = { id: nextId(interviews, "i"), ...values };
      setInterviews((prev) => [newInterview, ...prev]);
      toast.success("Interview scheduled");
    }
    closeForm();
  };

  const confirmDelete = () => {
    setInterviews((prev) => prev.filter((i) => i.id !== deleteTarget.id));
    toast.success("Interview deleted");
    setDeleteTarget(null);
  };

  const columns = useMemo(
    () => [
      {
        id: "candidate",
        header: "Candidate",
        accessorFn: (row) => candidatesById[row.candidateId]?.name || "",
        cell: ({ row }) => {
          const candidate = candidatesById[row.original.candidateId];
          return (
            <div className="flex items-center gap-3">
              <Avatar src={candidate?.avatar} name={candidate?.name} size="md" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink dark:text-slate-100">{candidate?.name || "Unknown"}</p>
                <p className="truncate text-xs text-muted">{row.original.round}</p>
              </div>
            </div>
          );
        },
      },
      {
        id: "job",
        header: "Job",
        accessorFn: (row) => jobsById[row.jobId]?.title || "",
        cell: ({ row }) => <span className="text-sm text-ink dark:text-slate-100">{jobsById[row.original.jobId]?.title || "—"}</span>,
      },
      { id: "type", header: "Type", accessorKey: "type", cell: ({ getValue }) => <span className="text-sm text-ink dark:text-slate-100">{getValue()}</span> },
      {
        id: "datetime",
        header: "Date & Time",
        accessorKey: "date",
        cell: ({ row }) => (
          <div>
            <p className="text-sm text-ink dark:text-slate-100">{row.original.date}</p>
            <p className="text-xs text-muted">{row.original.time} · {row.original.duration}m</p>
          </div>
        ),
      },
      {
        id: "status",
        header: "Status",
        accessorKey: "status",
        cell: ({ getValue }) => <Badge tone={STATUS_TONE[getValue()] || "default"}>{getValue()}</Badge>,
      },
      {
        id: "actions",
        header: "Actions",
        enableSorting: false,
        cell: ({ row }) => (
          <RowActions
            onView={() => setViewInterview(row.original)}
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
        title="Interviews"
        subtitle="Schedule and track interviews across every hiring pipeline"
        actions={
          <Button icon={CalendarPlus} onClick={openAdd}>
            Schedule Interview
          </Button>
        }
      />

      <Card>
        <TableToolbar search={search} onSearchChange={setSearch} placeholder="Search by candidate or round...">
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} placeholder="All statuses" options={STATUS_OPTIONS} containerClassName="w-40" />
        </TableToolbar>

        {interviews.length === 0 ? (
          <EmptyState icon={Inbox} title="No interviews scheduled" description="Schedule an interview to get started." actionLabel="Schedule Interview" onAction={openAdd} />
        ) : (
          <DataTable
            columns={columns}
            data={filtered}
            emptyTitle="No interviews match your filters"
            emptyDescription="Try a different search term or clear your filters."
            pageSize={6}
          />
        )}
      </Card>

      <InterviewFormModal
        open={formModal.open}
        mode={formModal.mode}
        initialValues={
          formModal.mode === "edit" && formModal.interview
            ? { ...formModal.interview, interviewers: (formModal.interview.interviewers || []).join(", "), meetingLink: formModal.interview.meetingLink || "" }
            : { candidateId: "", jobId: "", round: "", type: "Video Call", interviewers: "", date: "", time: "", duration: 30, status: "Scheduled", meetingLink: "" }
        }
        onClose={closeForm}
        onSubmit={handleFormSubmit}
      />

      <InterviewDetailModal open={!!viewInterview} onClose={() => setViewInterview(null)} interview={viewInterview} />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete this interview?"
        description={`This will permanently cancel and remove "${deleteTarget?.round}". This action cannot be undone.`}
        confirmLabel="Delete Interview"
      />
    </div>
  );
}
