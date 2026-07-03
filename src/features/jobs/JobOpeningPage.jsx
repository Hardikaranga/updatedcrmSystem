import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Briefcase, Plus, Pencil, MapPin, IndianRupee, Users, CalendarDays, Inbox, ListChecks } from "lucide-react";

import jobsSeed from "../../data/jobs.json";
import recruitersData from "../../data/recruiters.json";
import { nextId } from "../../lib/lookups";

import PageHeader from "../../components/common/PageHeader";
import TableToolbar from "../../components/common/TableToolbar";
import DataTable from "../../components/common/DataTable";
import EmptyState from "../../components/common/EmptyState";
import RowActions from "../../components/common/RowActions";
import { Card } from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import Textarea from "../../components/ui/Textarea";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";

const recruitersById = recruitersData.reduce((acc, r) => ({ ...acc, [r.id]: r }), {});

const STATUS_OPTIONS = ["Open", "On Hold", "Closed"].map((s) => ({ value: s, label: s }));
const TYPE_OPTIONS = ["Full-time", "Part-time", "Contract", "Internship"].map((s) => ({ value: s, label: s }));
const STATUS_TONE = { Open: "success", "On Hold": "warning", Closed: "danger" };

function JobFormModal({ open, onClose, onSubmit, initialValues, mode }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ values: initialValues });

  const submit = (values) => {
    onSubmit({
      ...values,
      openings: Number(values.openings) || 0,
      applicants: Number(values.applicants) || 0,
      requirements:
        typeof values.requirements === "string"
          ? values.requirements.split("\n").map((s) => s.trim()).filter(Boolean)
          : values.requirements,
    });
    reset();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={mode === "edit" ? "Edit Job Opening" : "Add Job Opening"}
      description={mode === "edit" ? "Update the details of this job opening." : "Post a new job opening."}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button icon={mode === "edit" ? Pencil : Plus} onClick={handleSubmit(submit)}>
            {mode === "edit" ? "Save changes" : "Add Job Opening"}
          </Button>
        </>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit(submit)} noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Job title" required error={errors.title?.message} {...register("title", { required: "Required" })} />
          <Input label="Department" required error={errors.department?.message} {...register("department", { required: "Required" })} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Location" required error={errors.location?.message} {...register("location", { required: "Required" })} />
          <Select label="Job type" required options={TYPE_OPTIONS} error={errors.type?.message} {...register("type", { required: "Required" })} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input label="Experience" placeholder="e.g. 3-5 yrs" {...register("experience")} />
          <Input label="Salary range" placeholder="e.g. ₹18L - ₹26L" {...register("salaryRange")} />
          <Select label="Status" required options={STATUS_OPTIONS} error={errors.status?.message} {...register("status", { required: "Required" })} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input label="Openings" type="number" min="0" {...register("openings")} />
          <Input label="Applicants" type="number" min="0" {...register("applicants")} />
          <Select label="Recruiter" options={recruitersData.map((r) => ({ value: r.id, label: r.name }))} placeholder="Assign recruiter" {...register("recruiterId")} />
        </div>
        <Textarea label="Description" rows={3} {...register("description")} />
        <Textarea label="Requirements" rows={3} hint="One per line" {...register("requirements")} />
      </form>
    </Modal>
  );
}

function JobDetailModal({ open, onClose, job }) {
  if (!job) return null;
  const recruiter = recruitersById[job.recruiterId];

  return (
    <Modal open={open} onClose={onClose} title={job.title} description={`${job.department} · ${job.location}`} size="lg">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-gray-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <Badge tone={STATUS_TONE[job.status] || "default"}>{job.status}</Badge>
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted">
            <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" /> {job.location}</span>
            <span className="inline-flex items-center gap-1"><IndianRupee className="h-3 w-3" /> {job.salaryRange}</span>
            <span className="inline-flex items-center gap-1"><Users className="h-3 w-3" /> {job.applicants} applicants</span>
            <span className="inline-flex items-center gap-1"><CalendarDays className="h-3 w-3" /> Posted {job.postedOn}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-lg border border-border p-3 dark:border-slate-800">
            <p className="text-[11px] text-muted">Type</p>
            <p className="mt-0.5 text-sm font-medium text-ink dark:text-slate-100">{job.type}</p>
          </div>
          <div className="rounded-lg border border-border p-3 dark:border-slate-800">
            <p className="text-[11px] text-muted">Experience</p>
            <p className="mt-0.5 text-sm font-medium text-ink dark:text-slate-100">{job.experience}</p>
          </div>
          <div className="rounded-lg border border-border p-3 dark:border-slate-800">
            <p className="text-[11px] text-muted">Openings</p>
            <p className="mt-0.5 text-sm font-medium text-ink dark:text-slate-100">{job.openings}</p>
          </div>
          <div className="rounded-lg border border-border p-3 dark:border-slate-800">
            <p className="text-[11px] text-muted">Recruiter</p>
            <p className="mt-0.5 truncate text-sm font-medium text-ink dark:text-slate-100">{recruiter?.name || "Unassigned"}</p>
          </div>
        </div>

        {job.description && (
          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted">Description</p>
            <p className="text-sm leading-relaxed text-ink dark:text-slate-100">{job.description}</p>
          </div>
        )}

        {(job.requirements || []).length > 0 && (
          <div>
            <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
              <ListChecks className="h-3.5 w-3.5" /> Requirements
            </p>
            <ul className="space-y-1.5">
              {job.requirements.map((req, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-ink dark:text-slate-100">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary-500" />
                  {req}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Modal>
  );
}

export default function JobOpeningPage() {
  const [jobs, setJobs] = useState(jobsSeed);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [deptFilter, setDeptFilter] = useState("");

  const [viewJob, setViewJob] = useState(null);
  const [formModal, setFormModal] = useState({ open: false, mode: "add", job: null });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const departmentOptions = useMemo(
    () => [...new Set(jobs.map((j) => j.department))].map((d) => ({ value: d, label: d })),
    [jobs]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return jobs.filter((j) => {
      const matchesSearch = !q || j.title.toLowerCase().includes(q) || j.department.toLowerCase().includes(q) || j.location.toLowerCase().includes(q);
      const matchesStatus = !statusFilter || j.status === statusFilter;
      const matchesDept = !deptFilter || j.department === deptFilter;
      return matchesSearch && matchesStatus && matchesDept;
    });
  }, [jobs, search, statusFilter, deptFilter]);

  const openAdd = () => setFormModal({ open: true, mode: "add", job: null });
  const openEdit = (job) => setFormModal({ open: true, mode: "edit", job });
  const closeForm = () => setFormModal({ open: false, mode: "add", job: null });

  const handleFormSubmit = (values) => {
    if (formModal.mode === "edit") {
      setJobs((prev) => prev.map((j) => (j.id === formModal.job.id ? { ...j, ...values } : j)));
      toast.success("Job opening updated");
    } else {
      const newJob = { id: nextId(jobs, "j"), postedOn: new Date().toISOString().slice(0, 10), ...values };
      setJobs((prev) => [newJob, ...prev]);
      toast.success("Job opening added");
    }
    closeForm();
  };

  const confirmDelete = () => {
    setJobs((prev) => prev.filter((j) => j.id !== deleteTarget.id));
    toast.success("Job opening deleted");
    setDeleteTarget(null);
  };

  const columns = useMemo(
    () => [
      {
        id: "title",
        header: "Job",
        accessorKey: "title",
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-700 dark:bg-primary-950/40 dark:text-primary-300">
              <Briefcase className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-ink dark:text-slate-100">{row.original.title}</p>
              <p className="truncate text-xs text-muted">{row.original.department}</p>
            </div>
          </div>
        ),
      },
      { id: "location", header: "Location", accessorKey: "location", cell: ({ getValue }) => <span className="text-sm text-ink dark:text-slate-100">{getValue()}</span> },
      { id: "type", header: "Type", accessorKey: "type", cell: ({ getValue }) => <span className="text-sm text-ink dark:text-slate-100">{getValue()}</span> },
      { id: "salaryRange", header: "Salary", accessorKey: "salaryRange", cell: ({ getValue }) => <span className="text-sm text-ink dark:text-slate-100">{getValue()}</span> },
      {
        id: "status",
        header: "Status",
        accessorKey: "status",
        cell: ({ getValue }) => <Badge tone={STATUS_TONE[getValue()] || "default"}>{getValue()}</Badge>,
      },
      {
        id: "openings",
        header: "Openings / Applicants",
        accessorKey: "openings",
        cell: ({ row }) => (
          <span className="text-sm text-ink dark:text-slate-100">
            {row.original.openings} / {row.original.applicants}
          </span>
        ),
      },
      {
        id: "actions",
        header: "Actions",
        enableSorting: false,
        cell: ({ row }) => (
          <RowActions
            onView={() => setViewJob(row.original)}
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
        title="Job Openings"
        subtitle="Post, track, and manage all your open positions"
        actions={
          <Button icon={Plus} onClick={openAdd}>
            Add Job Opening
          </Button>
        }
      />

      <Card>
        <TableToolbar search={search} onSearchChange={setSearch} placeholder="Search by title, department, or location...">
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} placeholder="All statuses" options={STATUS_OPTIONS} containerClassName="w-40" />
          <Select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} placeholder="All departments" options={departmentOptions} containerClassName="w-44" />
        </TableToolbar>

        {jobs.length === 0 ? (
          <EmptyState icon={Inbox} title="No job openings yet" description="Post a job to start receiving applications." actionLabel="Add Job Opening" onAction={openAdd} />
        ) : (
          <DataTable
            columns={columns}
            data={filtered}
            emptyTitle="No jobs match your filters"
            emptyDescription="Try a different search term or clear your filters."
            pageSize={6}
          />
        )}
      </Card>

      <JobFormModal
        open={formModal.open}
        mode={formModal.mode}
        initialValues={
          formModal.mode === "edit" && formModal.job
            ? { ...formModal.job, requirements: (formModal.job.requirements || []).join("\n") }
            : {
                title: "",
                department: "",
                location: "",
                type: "Full-time",
                experience: "",
                salaryRange: "",
                status: "Open",
                openings: 1,
                applicants: 0,
                recruiterId: "",
                description: "",
                requirements: "",
              }
        }
        onClose={closeForm}
        onSubmit={handleFormSubmit}
      />

      <JobDetailModal open={!!viewJob} onClose={() => setViewJob(null)} job={viewJob} />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete this job opening?"
        description={`This will permanently remove "${deleteTarget?.title}" and its applications data. This action cannot be undone.`}
        confirmLabel="Delete Job"
      />
    </div>
  );
}
