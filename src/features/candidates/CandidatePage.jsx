import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import {
  UserPlus,
  Pencil,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  GraduationCap,
  Sparkles,
  Star,
  FileText,
  Download,
  Inbox,
} from "lucide-react";

import candidatesSeed from "../../data/candidates.json";
import jobsData from "../../data/jobs.json";
import { nextId } from "../../lib/lookups";

import PageHeader from "../../components/common/PageHeader";
import TableToolbar from "../../components/common/TableToolbar";
import DataTable from "../../components/common/DataTable";
import EmptyState from "../../components/common/EmptyState";
import RowActions from "../../components/common/RowActions";
import { Card } from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Avatar from "../../components/ui/Avatar";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import Textarea from "../../components/ui/Textarea";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";

const jobsById = jobsData.reduce((acc, j) => ({ ...acc, [j.id]: j }), {});

const STATUS_OPTIONS = [
  "New",
  "Screening",
  "Interviewing",
  "Offer Extended",
  "Hired",
  "Rejected",
].map((s) => ({ value: s, label: s }));

const STATUS_TONE = {
  New: "info",
  Screening: "warning",
  Interviewing: "primary",
  "Offer Extended": "success",
  Hired: "success",
  Rejected: "danger",
};

const SOURCE_OPTIONS = ["LinkedIn", "Referral", "Job Board", "Company Website", "Other"].map((s) => ({
  value: s,
  label: s,
}));

function CandidateFormModal({ open, onClose, onSubmit, initialValues, mode }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ values: initialValues });

  const submit = (values) => {
    onSubmit({
      ...values,
      rating: Number(values.rating) || 0,
      skills: typeof values.skills === "string" ? values.skills.split(",").map((s) => s.trim()).filter(Boolean) : values.skills,
    });
    reset();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={mode === "edit" ? "Edit Candidate" : "Add Candidate"}
      description={mode === "edit" ? "Update this candidate's profile." : "Add a new candidate to your talent pool."}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button icon={mode === "edit" ? Pencil : UserPlus} onClick={handleSubmit(submit)}>
            {mode === "edit" ? "Save changes" : "Add Candidate"}
          </Button>
        </>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit(submit)} noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Full name" required error={errors.name?.message} {...register("name", { required: "Required" })} />
          <Input label="Email" type="email" required error={errors.email?.message} {...register("email", { required: "Required" })} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Phone" required error={errors.phone?.message} {...register("phone", { required: "Required" })} />
          <Input label="Location" required error={errors.location?.message} {...register("location", { required: "Required" })} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Current title" required error={errors.currentTitle?.message} {...register("currentTitle", { required: "Required" })} />
          <Input label="Current company" {...register("currentCompany")} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input label="Experience" placeholder="e.g. 5 yrs" {...register("experience")} />
          <Select label="Source" options={SOURCE_OPTIONS} placeholder="Select source" {...register("source")} />
          <Select label="Applied for" options={jobsData.map((j) => ({ value: j.id, label: j.title }))} placeholder="Select job" {...register("appliedFor")} />
        </div>
        <Input label="Skills" hint="Comma separated" placeholder="React, TypeScript, Node.js" {...register("skills")} />
        <Textarea label="Education" rows={2} {...register("education")} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select label="Status" required options={STATUS_OPTIONS} error={errors.status?.message} {...register("status", { required: "Required" })} />
          <Select
            label="Rating"
            options={[0, 1, 2, 3, 4, 5].map((n) => ({ value: n, label: `${n} star${n === 1 ? "" : "s"}` }))}
            {...register("rating")}
          />
        </div>
      </form>
    </Modal>
  );
}

function CandidateDetailModal({ open, onClose, candidate }) {
  if (!candidate) return null;
  const job = jobsById[candidate.appliedFor];

  return (
    <Modal open={open} onClose={onClose} title="Candidate Profile" size="lg">
      <div className="space-y-6">
        <div className="flex flex-col gap-4 rounded-xl border border-border bg-gray-50/60 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-800/40">
          <div className="flex items-center gap-3">
            <Avatar src={candidate.avatar} name={candidate.name} size="lg" className="h-14 w-14" />
            <div>
              <p className="text-base font-semibold text-ink dark:text-slate-100">{candidate.name}</p>
              <p className="text-sm text-muted">
                {candidate.currentTitle} {candidate.currentCompany && `· ${candidate.currentCompany}`}
              </p>
              <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                <span className="inline-flex items-center gap-1">
                  <Mail className="h-3 w-3" /> {candidate.email}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Phone className="h-3 w-3" /> {candidate.phone}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3 w-3" /> {candidate.location}
                </span>
              </div>
            </div>
          </div>
          <Badge tone={STATUS_TONE[candidate.status] || "default"} className="shrink-0 self-start sm:self-center">
            {candidate.status}
          </Badge>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-border p-3.5 dark:border-slate-800">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
              <Briefcase className="h-3.5 w-3.5" /> Experience
            </p>
            <p className="mt-1.5 text-sm text-ink dark:text-slate-100">{candidate.experience || "Not specified"}</p>
          </div>
          <div className="rounded-lg border border-border p-3.5 dark:border-slate-800">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
              <GraduationCap className="h-3.5 w-3.5" /> Education
            </p>
            <p className="mt-1.5 text-sm text-ink dark:text-slate-100">{candidate.education || "Not specified"}</p>
          </div>
        </div>

        <div>
          <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
            <Sparkles className="h-3.5 w-3.5" /> Skills
          </p>
          <div className="flex flex-wrap gap-2">
            {(candidate.skills || []).length > 0 ? (
              candidate.skills.map((skill) => (
                <Badge key={skill} tone="primary">
                  {skill}
                </Badge>
              ))
            ) : (
              <p className="text-sm text-muted">No skills on file.</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-lg border border-border p-3 dark:border-slate-800">
            <p className="text-[11px] text-muted">Applied for</p>
            <p className="mt-0.5 truncate text-sm font-medium text-ink dark:text-slate-100">{job?.title || "—"}</p>
          </div>
          <div className="rounded-lg border border-border p-3 dark:border-slate-800">
            <p className="text-[11px] text-muted">Source</p>
            <p className="mt-0.5 text-sm font-medium text-ink dark:text-slate-100">{candidate.source || "—"}</p>
          </div>
          <div className="rounded-lg border border-border p-3 dark:border-slate-800">
            <p className="text-[11px] text-muted">Rating</p>
            <p className="mt-0.5 inline-flex items-center gap-1 text-sm font-medium text-ink dark:text-slate-100">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {candidate.rating || 0}/5
            </p>
          </div>
          <div className="rounded-lg border border-border p-3 dark:border-slate-800">
            <p className="text-[11px] text-muted">Added on</p>
            <p className="mt-0.5 text-sm font-medium text-ink dark:text-slate-100">{candidate.addedOn}</p>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-dashed border-primary-200 bg-primary-50/50 p-4 dark:border-primary-900 dark:bg-primary-950/20">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-primary-700 shadow-card dark:bg-slate-900">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-medium text-ink dark:text-slate-100">{candidate.resumeUrl || "No resume on file"}</p>
              <p className="text-xs text-muted">Resume attached to this profile</p>
            </div>
          </div>
          <Button
            size="sm"
            icon={Download}
            onClick={() => toast("This is demo data — no real file is attached.", { icon: "📄" })}
          >
            View / Download
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export default function CandidatePage() {
  const [candidates, setCandidates] = useState(candidatesSeed);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [viewCandidate, setViewCandidate] = useState(null);
  const [formModal, setFormModal] = useState({ open: false, mode: "add", candidate: null });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return candidates.filter((c) => {
      const matchesSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.currentTitle?.toLowerCase().includes(q) ||
        (c.skills || []).some((s) => s.toLowerCase().includes(q));
      const matchesStatus = !statusFilter || c.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [candidates, search, statusFilter]);

  const openAdd = () => setFormModal({ open: true, mode: "add", candidate: null });
  const openEdit = (candidate) => setFormModal({ open: true, mode: "edit", candidate });
  const closeForm = () => setFormModal({ open: false, mode: "add", candidate: null });

  const handleFormSubmit = (values) => {
    if (formModal.mode === "edit") {
      setCandidates((prev) => prev.map((c) => (c.id === formModal.candidate.id ? { ...c, ...values } : c)));
      toast.success("Candidate updated");
    } else {
      const newCandidate = { id: nextId(candidates, "c"), avatar: "", rating: 0, addedOn: new Date().toISOString().slice(0, 10), ...values };
      setCandidates((prev) => [newCandidate, ...prev]);
      toast.success("Candidate added");
    }
    closeForm();
  };

  const confirmDelete = () => {
    setCandidates((prev) => prev.filter((c) => c.id !== deleteTarget.id));
    toast.success("Candidate deleted");
    setDeleteTarget(null);
  };

  const columns = useMemo(
    () => [
      {
        id: "name",
        header: "Candidate",
        accessorKey: "name",
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <Avatar src={row.original.avatar} name={row.original.name} size="md" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-ink dark:text-slate-100">{row.original.name}</p>
              <p className="truncate text-xs text-muted">{row.original.currentTitle}</p>
            </div>
          </div>
        ),
      },
      {
        id: "contact",
        header: "Contact",
        accessorKey: "email",
        cell: ({ row }) => (
          <div>
            <p className="text-sm text-ink dark:text-slate-100">{row.original.email}</p>
            <p className="text-xs text-muted">{row.original.phone}</p>
          </div>
        ),
      },
      { id: "location", header: "Location", accessorKey: "location", cell: ({ getValue }) => <span className="text-sm text-ink dark:text-slate-100">{getValue()}</span> },
      { id: "experience", header: "Experience", accessorKey: "experience", cell: ({ getValue }) => <span className="text-sm text-ink dark:text-slate-100">{getValue()}</span> },
      {
        id: "status",
        header: "Status",
        accessorKey: "status",
        cell: ({ getValue }) => <Badge tone={STATUS_TONE[getValue()] || "default"}>{getValue()}</Badge>,
      },
      {
        id: "rating",
        header: "Rating",
        accessorKey: "rating",
        cell: ({ getValue }) => (
          <span className="inline-flex items-center gap-1 text-sm text-ink dark:text-slate-100">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {getValue() || 0}
          </span>
        ),
      },
      {
        id: "actions",
        header: "Actions",
        enableSorting: false,
        cell: ({ row }) => (
          <RowActions
            onView={() => setViewCandidate(row.original)}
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
        title="Candidates"
        subtitle="Manage and track every candidate in your talent pipeline"
        actions={
          <Button icon={UserPlus} onClick={openAdd}>
            Add Candidate
          </Button>
        }
      />

      <Card>
        <TableToolbar search={search} onSearchChange={setSearch} placeholder="Search by name, email, title, or skill...">
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            placeholder="All statuses"
            options={STATUS_OPTIONS}
            containerClassName="w-44"
          />
        </TableToolbar>

        {candidates.length === 0 ? (
          <EmptyState icon={Inbox} title="No candidates yet" description="Add a candidate to get started." actionLabel="Add Candidate" onAction={openAdd} />
        ) : (
          <DataTable
            columns={columns}
            data={filtered}
            emptyTitle="No candidates match your filters"
            emptyDescription="Try a different search term or clear your filters."
            pageSize={6}
          />
        )}
      </Card>

      <CandidateFormModal
        open={formModal.open}
        mode={formModal.mode}
        initialValues={
          formModal.mode === "edit" && formModal.candidate
            ? { ...formModal.candidate, skills: (formModal.candidate.skills || []).join(", ") }
            : {
                name: "",
                email: "",
                phone: "",
                location: "",
                currentTitle: "",
                currentCompany: "",
                experience: "",
                source: "",
                appliedFor: "",
                skills: "",
                education: "",
                status: "New",
                rating: 0,
              }
        }
        onClose={closeForm}
        onSubmit={handleFormSubmit}
      />

      <CandidateDetailModal open={!!viewCandidate} onClose={() => setViewCandidate(null)} candidate={viewCandidate} />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete this candidate?"
        description={`This will permanently remove "${deleteTarget?.name}" from your talent pool. This action cannot be undone.`}
        confirmLabel="Delete Candidate"
      />
    </div>
  );
}
