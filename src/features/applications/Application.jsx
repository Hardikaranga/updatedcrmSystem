import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { ClipboardPlus, Pencil, Briefcase, CalendarDays, UserCog, Inbox } from "lucide-react";

import applicationsSeed from "../../data/applications.json";
import jobsData from "../../data/jobs.json";
import { candidatesById, jobsById, recruitersById, nextId } from "../../lib/lookups";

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
const recruitersData = Object.values(recruitersById);

const STAGE_OPTIONS = ["Applied", "Screening", "Interview", "Offer", "Hired", "Rejected"].map((s) => ({ value: s, label: s }));
const STAGE_TONE = { Applied: "info", Screening: "warning", Interview: "primary", Offer: "success", Hired: "success", Rejected: "danger" };

function ApplicationFormModal({ open, onClose, onSubmit, initialValues, mode }) {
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
      title={mode === "edit" ? "Edit Application" : "New Application"}
      description={mode === "edit" ? "Update this application's stage and details." : "Link a candidate to a job opening."}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button icon={mode === "edit" ? Pencil : ClipboardPlus} onClick={handleSubmit(submit)}>
            {mode === "edit" ? "Save changes" : "Create Application"}
          </Button>
        </>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit(submit)} noValidate>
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select label="Stage" required options={STAGE_OPTIONS} error={errors.stage?.message} {...register("stage", { required: "Required" })} />
          <Select
            label="Recruiter"
            placeholder="Assign recruiter"
            options={recruitersData.map((r) => ({ value: r.id, label: r.name }))}
            {...register("recruiterId")}
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Applied on" type="date" required error={errors.appliedOn?.message} {...register("appliedOn", { required: "Required" })} />
          <Input label="Last updated" type="date" {...register("lastUpdated")} />
        </div>
      </form>
    </Modal>
  );
}

function ApplicationDetailModal({ open, onClose, application }) {
  if (!application) return null;
  const candidate = candidatesById[application.candidateId];
  const job = jobsById[application.jobId];
  const recruiter = recruitersById[application.recruiterId];

  return (
    <Modal open={open} onClose={onClose} title="Application Details" size="md">
      <div className="space-y-5">
        <div className="flex items-center justify-between rounded-xl border border-border bg-gray-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div className="flex items-center gap-3">
            <Avatar src={candidate?.avatar} name={candidate?.name} size="lg" className="h-12 w-12" />
            <div>
              <p className="text-sm font-semibold text-ink dark:text-slate-100">{candidate?.name || "Unknown"}</p>
              <p className="text-xs text-muted">{candidate?.currentTitle}</p>
            </div>
          </div>
          <Badge tone={STAGE_TONE[application.stage] || "default"}>{application.stage}</Badge>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-border p-3.5 dark:border-slate-800">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
              <Briefcase className="h-3.5 w-3.5" /> Job Applied For
            </p>
            <p className="mt-1.5 text-sm text-ink dark:text-slate-100">{job?.title || "—"}</p>
            <p className="text-xs text-muted">{job?.department}</p>
          </div>
          <div className="rounded-lg border border-border p-3.5 dark:border-slate-800">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
              <UserCog className="h-3.5 w-3.5" /> Recruiter
            </p>
            <p className="mt-1.5 text-sm text-ink dark:text-slate-100">{recruiter?.name || "Unassigned"}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-border p-3 dark:border-slate-800">
            <p className="inline-flex items-center gap-1.5 text-[11px] text-muted"><CalendarDays className="h-3 w-3" /> Applied on</p>
            <p className="mt-0.5 text-sm font-medium text-ink dark:text-slate-100">{application.appliedOn}</p>
          </div>
          <div className="rounded-lg border border-border p-3 dark:border-slate-800">
            <p className="inline-flex items-center gap-1.5 text-[11px] text-muted"><CalendarDays className="h-3 w-3" /> Last updated</p>
            <p className="mt-0.5 text-sm font-medium text-ink dark:text-slate-100">{application.lastUpdated}</p>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default function ApplicationPage() {
  const [applications, setApplications] = useState(applicationsSeed);
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState("");

  const [viewApplication, setViewApplication] = useState(null);
  const [formModal, setFormModal] = useState({ open: false, mode: "add", application: null });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications.filter((a) => {
      const candidate = candidatesById[a.candidateId];
      const job = jobsById[a.jobId];
      const matchesSearch = !q || candidate?.name?.toLowerCase().includes(q) || job?.title?.toLowerCase().includes(q);
      const matchesStage = !stageFilter || a.stage === stageFilter;
      return matchesSearch && matchesStage;
    });
  }, [applications, search, stageFilter]);

  const openAdd = () => setFormModal({ open: true, mode: "add", application: null });
  const openEdit = (application) => setFormModal({ open: true, mode: "edit", application });
  const closeForm = () => setFormModal({ open: false, mode: "add", application: null });

  const handleFormSubmit = (values) => {
    if (formModal.mode === "edit") {
      setApplications((prev) => prev.map((a) => (a.id === formModal.application.id ? { ...a, ...values } : a)));
      toast.success("Application updated");
    } else {
      const newApplication = {
        id: nextId(applications, "a"),
        lastUpdated: values.appliedOn,
        ...values,
      };
      setApplications((prev) => [newApplication, ...prev]);
      toast.success("Application created");
    }
    closeForm();
  };

  const confirmDelete = () => {
    setApplications((prev) => prev.filter((a) => a.id !== deleteTarget.id));
    toast.success("Application deleted");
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
                <p className="truncate text-xs text-muted">{candidate?.currentTitle}</p>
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
      {
        id: "stage",
        header: "Stage",
        accessorKey: "stage",
        cell: ({ getValue }) => <Badge tone={STAGE_TONE[getValue()] || "default"}>{getValue()}</Badge>,
      },
      { id: "appliedOn", header: "Applied On", accessorKey: "appliedOn", cell: ({ getValue }) => <span className="text-sm text-ink dark:text-slate-100">{getValue()}</span> },
      { id: "lastUpdated", header: "Last Updated", accessorKey: "lastUpdated", cell: ({ getValue }) => <span className="text-sm text-ink dark:text-slate-100">{getValue()}</span> },
      {
        id: "recruiter",
        header: "Recruiter",
        accessorFn: (row) => recruitersById[row.recruiterId]?.name || "",
        cell: ({ row }) => <span className="text-sm text-ink dark:text-slate-100">{recruitersById[row.original.recruiterId]?.name || "—"}</span>,
      },
      {
        id: "actions",
        header: "Actions",
        enableSorting: false,
        cell: ({ row }) => (
          <RowActions
            onView={() => setViewApplication(row.original)}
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
        title="Applications"
        subtitle="Track every application as it moves through your hiring stages"
        actions={
          <Button icon={ClipboardPlus} onClick={openAdd}>
            New Application
          </Button>
        }
      />

      <Card>
        <TableToolbar search={search} onSearchChange={setSearch} placeholder="Search by candidate or job title...">
          <Select value={stageFilter} onChange={(e) => setStageFilter(e.target.value)} placeholder="All stages" options={STAGE_OPTIONS} containerClassName="w-40" />
        </TableToolbar>

        {applications.length === 0 ? (
          <EmptyState icon={Inbox} title="No applications yet" description="Create an application to link a candidate to a job." actionLabel="New Application" onAction={openAdd} />
        ) : (
          <DataTable
            columns={columns}
            data={filtered}
            emptyTitle="No applications match your filters"
            emptyDescription="Try a different search term or clear your filters."
            pageSize={6}
          />
        )}
      </Card>

      <ApplicationFormModal
        open={formModal.open}
        mode={formModal.mode}
        initialValues={
          formModal.mode === "edit" && formModal.application
            ? formModal.application
            : { candidateId: "", jobId: "", stage: "Applied", appliedOn: new Date().toISOString().slice(0, 10), lastUpdated: "", recruiterId: "" }
        }
        onClose={closeForm}
        onSubmit={handleFormSubmit}
      />

      <ApplicationDetailModal open={!!viewApplication} onClose={() => setViewApplication(null)} application={viewApplication} />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete this application?"
        description="This will permanently remove this application record. This action cannot be undone."
        confirmLabel="Delete Application"
      />
    </div>
  );
}
