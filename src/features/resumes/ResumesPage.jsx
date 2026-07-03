import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import {
  Upload,
  Eye,
  Pencil,
  Trash2,
  FileText,
  Download,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  GraduationCap,
  CalendarDays,
  Sparkles,
  Inbox,
} from "lucide-react";

import resumesSeed from "../../data/resumes.json";
import candidatesData from "../../data/candidates.json";

import PageHeader from "../../components/common/PageHeader";
import SearchInput from "../../components/common/SearchInput";
import DataTable from "../../components/common/DataTable";
import EmptyState from "../../components/common/EmptyState";
import { Card } from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Avatar from "../../components/ui/Avatar";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import SearchableSelect from "../../components/ui/SearchableSelect";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";

const STATUS_OPTIONS = [
  { value: "Verified", label: "Verified" },
  { value: "Pending Review", label: "Pending Review" },
  { value: "Uploaded", label: "Uploaded" },
  { value: "Rejected", label: "Rejected" },
];

const FILE_TYPE_OPTIONS = [
  { value: "PDF", label: "PDF" },
  { value: "DOCX", label: "DOCX" },
  { value: "DOC", label: "DOC" },
];

const STATUS_TONE = {
  Verified: "success",
  "Pending Review": "warning",
  Uploaded: "info",
  Rejected: "danger",
};

// Higher weight = more relevant to a recruiter looking for the best candidates
// (a verified resume is a stronger signal than an unverified or rejected one).
const STATUS_RELEVANCE_WEIGHT = {
  Verified: 3,
  "Pending Review": 2,
  Uploaded: 1,
  Rejected: 0,
};

const candidateById = candidatesData.reduce((acc, c) => ({ ...acc, [c.id]: c }), {});

const JOB_ROLE_OPTIONS = Array.from(new Set(candidatesData.map((c) => c.currentTitle).filter(Boolean)))
  .sort((a, b) => a.localeCompare(b))
  .map((title) => ({ value: title, label: title }));

function nextResumeId(resumes) {
  const max = resumes.reduce((m, r) => {
    const n = parseInt(String(r.id).replace(/\D/g, ""), 10);
    return Number.isFinite(n) && n > m ? n : m;
  }, 0);
  return `res${max + 1}`;
}

function todayISODate() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

// Extracts a numeric years-of-experience value from strings like "5 yrs" or "4.5 yrs".
function experienceYears(candidate) {
  const match = String(candidate?.experience || "").match(/[\d.]+/);
  return match ? parseFloat(match[0]) : 0;
}

// How well a resume/candidate matches the active search text — stronger,
// earlier matches (whole word / starts-with) score higher than a loose
// substring match anywhere in the field.
function searchMatchScore(resume, candidate, query) {
  if (!query) return 0;
  const q = query.trim().toLowerCase();
  if (!q) return 0;

  const fields = [candidate?.name, candidate?.currentTitle, resume.fileName].filter(Boolean).map((v) => v.toLowerCase());

  let score = 0;
  for (const field of fields) {
    if (field === q) score = Math.max(score, 100);
    else if (field.startsWith(q)) score = Math.max(score, 75);
    else if (field.includes(` ${q}`)) score = Math.max(score, 50);
    else if (field.includes(q)) score = Math.max(score, 25);
  }
  return score;
}

// Combined relevance score used as the primary sort key: how well the resume
// matches the active search, plus the strength of its verification status
// (a Verified resume is a more reliable/relevant result than a Rejected one).
function relevanceScore(resume, candidate, query) {
  return searchMatchScore(resume, candidate, query) + (STATUS_RELEVANCE_WEIGHT[resume.status] ?? 0);
}

// Sorts resumes so recruiters see the best candidates first: most relevant
// match, then most experienced, then most recently uploaded.
function sortByRelevanceExperienceRecency(resumes, query) {
  return [...resumes].sort((a, b) => {
    const candidateA = candidateById[a.candidateId];
    const candidateB = candidateById[b.candidateId];

    const relevanceDiff = relevanceScore(b, candidateB, query) - relevanceScore(a, candidateA, query);
    if (relevanceDiff !== 0) return relevanceDiff;

    const experienceDiff = experienceYears(candidateB) - experienceYears(candidateA);
    if (experienceDiff !== 0) return experienceDiff;

    return new Date(b.uploadedOn) - new Date(a.uploadedOn);
  });
}

// ---------- Add / Edit form ----------
function ResumeFormModal({ open, onClose, onSubmit, initialValues, mode }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ values: initialValues });

  const submit = (values) => {
    onSubmit(values);
    reset();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === "edit" ? "Edit Resume" : "Upload Resume"}
      description={
        mode === "edit"
          ? "Update the resume record for this candidate."
          : "Add a resume record for an existing candidate. No real file is uploaded — this is a demo dataset."
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button icon={mode === "edit" ? Pencil : Upload} onClick={handleSubmit(submit)}>
            {mode === "edit" ? "Save changes" : "Upload Resume"}
          </Button>
        </>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit(submit)} noValidate>
        <Select
          label="Candidate"
          required
          placeholder="Select a candidate"
          options={candidatesData.map((c) => ({ value: c.id, label: `${c.name} — ${c.currentTitle}` }))}
          error={errors.candidateId?.message}
          {...register("candidateId", { required: "Please select a candidate" })}
        />
        <Input
          label="File name"
          placeholder="e.g. Aditi_Rao_Resume.pdf"
          required
          error={errors.fileName?.message}
          {...register("fileName", { required: "File name is required" })}
        />
        <Select
          label="File type"
          required
          options={FILE_TYPE_OPTIONS}
          error={errors.fileType?.message}
          {...register("fileType", { required: "Required" })}
        />
        <Select
          label="Status"
          required
          options={STATUS_OPTIONS}
          error={errors.status?.message}
          {...register("status", { required: "Required" })}
        />
        {mode !== "edit" && (
          <p className="flex items-center gap-1.5 text-xs text-muted">
            <CalendarDays className="h-3.5 w-3.5" />
            Upload date will be set automatically to today's date.
          </p>
        )}
      </form>
    </Modal>
  );
}

// ---------- View details modal ----------
function ResumeDetailModal({ open, onClose, resume }) {
  if (!resume) return null;
  const candidate = candidateById[resume.candidateId];

  return (
    <Modal open={open} onClose={onClose} title="Resume Details" size="lg">
      <div className="space-y-6">
        {/* Candidate summary */}
        <div className="flex flex-col gap-4 rounded-xl border border-border bg-gray-50/60 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Avatar src={candidate?.avatar} name={candidate?.name} size="lg" className="h-14 w-14" />
            <div>
              <p className="text-base font-semibold text-ink">{candidate?.name || "Unknown candidate"}</p>
              <p className="text-sm text-muted">
                {candidate?.currentTitle} {candidate?.currentCompany && `· ${candidate.currentCompany}`}
              </p>
              <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                {candidate?.email && (
                  <span className="inline-flex items-center gap-1">
                    <Mail className="h-3 w-3" /> {candidate.email}
                  </span>
                )}
                {candidate?.phone && (
                  <span className="inline-flex items-center gap-1">
                    <Phone className="h-3 w-3" /> {candidate.phone}
                  </span>
                )}
                {candidate?.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" /> {candidate.location}
                  </span>
                )}
              </div>
            </div>
          </div>
          <Badge tone={STATUS_TONE[resume.status] || "default"} className="shrink-0 self-start sm:self-center">
            {resume.status}
          </Badge>
        </div>

        {/* File meta */}
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">File information</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-border p-3">
              <p className="text-[11px] text-muted">File name</p>
              <p className="mt-0.5 truncate text-sm font-medium text-ink" title={resume.fileName}>
                {resume.fileName}
              </p>
            </div>
            <div className="rounded-lg border border-border p-3">
              <p className="text-[11px] text-muted">Type</p>
              <p className="mt-0.5 text-sm font-medium text-ink">{resume.fileType}</p>
            </div>
            <div className="rounded-lg border border-border p-3">
              <p className="text-[11px] text-muted">Uploaded on</p>
              <p className="mt-0.5 text-sm font-medium text-ink">{resume.uploadedOn}</p>
            </div>
          </div>
        </div>

        {/* Experience & education */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-border p-3.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
              <Briefcase className="h-3.5 w-3.5" /> Experience
            </p>
            <p className="mt-1.5 text-sm text-ink">{candidate?.experience || "Not specified"}</p>
          </div>
          <div className="rounded-lg border border-border p-3.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
              <GraduationCap className="h-3.5 w-3.5" /> Education
            </p>
            <p className="mt-1.5 text-sm text-ink">{candidate?.education || "Not specified"}</p>
          </div>
        </div>

        {/* Skills */}
        <div>
          <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
            <Sparkles className="h-3.5 w-3.5" /> Skills
          </p>
          <div className="flex flex-wrap gap-2">
            {(candidate?.skills || []).length > 0 ? (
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

        {/* Download action */}
        <div className="flex items-center justify-between rounded-xl border border-dashed border-primary-200 bg-primary-50/50 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-primary-700 shadow-card">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-medium text-ink">{resume.fileName}</p>
              <p className="text-xs text-muted">
                <CalendarDays className="mr-1 inline h-3 w-3" /> Uploaded {resume.uploadedOn}
              </p>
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

export default function ResumesPage() {
  const [resumes, setResumes] = useState(resumesSeed);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [jobRoleFilter, setJobRoleFilter] = useState("");

  const [viewResume, setViewResume] = useState(null);
  const [formModal, setFormModal] = useState({ open: false, mode: "add", resume: null });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const matches = resumes.filter((r) => {
      const candidate = candidateById[r.candidateId];
      const matchesSearch =
        !q ||
        r.fileName.toLowerCase().includes(q) ||
        candidate?.name?.toLowerCase().includes(q) ||
        candidate?.currentTitle?.toLowerCase().includes(q);
      const matchesStatus = !statusFilter || r.status === statusFilter;
      const matchesType = !typeFilter || r.fileType === typeFilter;
      const matchesJobRole = !jobRoleFilter || candidate?.currentTitle === jobRoleFilter;
      return matchesSearch && matchesStatus && matchesType && matchesJobRole;
    });
    return sortByRelevanceExperienceRecency(matches, search);
  }, [resumes, search, statusFilter, typeFilter, jobRoleFilter]);

  const openAdd = () => setFormModal({ open: true, mode: "add", resume: null });
  const openEdit = (resume) => setFormModal({ open: true, mode: "edit", resume });
  const closeForm = () => setFormModal({ open: false, mode: "add", resume: null });

  const handleFormSubmit = (values) => {
    if (formModal.mode === "edit") {
      setResumes((prev) => prev.map((r) => (r.id === formModal.resume.id ? { ...r, ...values } : r)));
      toast.success("Resume updated");
    } else {
      const newResume = { id: nextResumeId(resumes), ...values, uploadedOn: todayISODate() };
      setResumes((prev) => [newResume, ...prev]);
      toast.success("Resume uploaded");
    }
    closeForm();
  };

  const confirmDelete = () => {
    setResumes((prev) => prev.filter((r) => r.id !== deleteTarget.id));
    toast.success("Resume deleted");
    setDeleteTarget(null);
  };

  const columns = useMemo(
    () => [
      {
        id: "candidate",
        header: "Candidate",
        accessorFn: (row) => candidateById[row.candidateId]?.name || "",
        cell: ({ row }) => {
          const candidate = candidateById[row.original.candidateId];
          return (
            <div className="flex items-center gap-3">
              <Avatar src={candidate?.avatar} name={candidate?.name} size="md" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink">{candidate?.name || "Unknown"}</p>
                <p className="truncate text-xs text-muted">{candidate?.currentTitle}</p>
              </div>
            </div>
          );
        },
      },
      {
        id: "file",
        header: "File",
        accessorKey: "fileName",
        cell: ({ row }) => (
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-700">
              <FileText className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="max-w-[220px] truncate text-sm font-medium text-ink" title={row.original.fileName}>
                {row.original.fileName}
              </p>
              <p className="text-xs text-muted">{row.original.fileType}</p>
            </div>
          </div>
        ),
      },
      {
        id: "uploadedOn",
        header: "Uploaded On",
        accessorKey: "uploadedOn",
        cell: ({ getValue }) => <span className="text-sm text-ink">{getValue()}</span>,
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
          <div className="flex items-center gap-1">
            <button
              onClick={() => setViewResume(row.original)}
              title="View"
              className="rounded-lg p-2 text-muted hover:bg-primary-50 hover:text-primary-700"
            >
              <Eye className="h-4 w-4" />
            </button>
            <button
              onClick={() => openEdit(row.original)}
              title="Edit"
              className="rounded-lg p-2 text-muted hover:bg-amber-50 hover:text-warning"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              onClick={() => setDeleteTarget(row.original)}
              title="Delete"
              className="rounded-lg p-2 text-muted hover:bg-red-50 hover:text-danger"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ),
      },
    ],
    []
  );

  return (
    <div>
      <PageHeader
        title="Resume Management"
        subtitle="Review, verify, and manage candidate resumes in one place"
        actions={
          <Button icon={Upload} onClick={openAdd}>
            Upload Resume
          </Button>
        }
      />

      <Card>
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by candidate, title, or file name..."
            className="sm:max-w-xs"
          />
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <SearchableSelect
              value={jobRoleFilter}
              onChange={setJobRoleFilter}
              options={JOB_ROLE_OPTIONS}
              placeholder="All job roles"
              emptyMessage="No matching job roles"
              containerClassName="w-full sm:w-52"
            />
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              placeholder="All statuses"
              options={STATUS_OPTIONS}
              containerClassName="w-full sm:w-40"
            />
            <Select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              placeholder="All file types"
              options={FILE_TYPE_OPTIONS}
              containerClassName="w-full sm:w-40"
            />
          </div>
        </div>

        {resumes.length > 0 && (
          <p className="flex items-center gap-1.5 border-b border-border bg-gray-50/60 px-4 py-2 text-xs text-muted">
            <Sparkles className="h-3.5 w-3.5" />
            Sorted to surface the best matches first — by relevance, then experience, then most recently uploaded. Click a column header to change the order.
          </p>
        )}

        {resumes.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title="No resumes yet"
            description="Upload a candidate's resume to get started."
            actionLabel="Upload Resume"
            onAction={openAdd}
          />
        ) : (
          <DataTable
            columns={columns}
            data={filtered}
            emptyTitle="No resumes match your filters"
            emptyDescription="Try a different search term or clear your filters."
            pageSize={6}
          />
        )}
      </Card>

      <ResumeFormModal
        open={formModal.open}
        mode={formModal.mode}
        initialValues={
          formModal.mode === "edit" && formModal.resume
            ? formModal.resume
            : { candidateId: "", fileName: "", fileType: "PDF", status: "Uploaded" }
        }
        onClose={closeForm}
        onSubmit={handleFormSubmit}
      />

      <ResumeDetailModal open={!!viewResume} onClose={() => setViewResume(null)} resume={viewResume} />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete this resume?"
        description={`This will permanently remove "${deleteTarget?.fileName}" from the records. This action cannot be undone.`}
        confirmLabel="Delete Resume"
      />
    </div>
  );
}
