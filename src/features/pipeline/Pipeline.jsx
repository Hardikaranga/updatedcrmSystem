import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Kanban, Pencil, UserCog, Inbox } from "lucide-react";

import pipelineSeed from "../../data/pipeline.json";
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
const STATUS_OPTIONS = ["Active", "Pending", "Completed", "Dropped"].map((s) => ({ value: s, label: s }));
const STAGE_TONE = { Applied: "info", Screening: "warning", Interview: "primary", Offer: "success", Hired: "success", Rejected: "danger" };
const STATUS_TONE = { Active: "info", Pending: "warning", Completed: "success", Dropped: "danger" };

function PipelineFormModal({ open, onClose, onSubmit, initialValues, mode }) {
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
      title={mode === "edit" ? "Update Pipeline" : "Update Pipeline"}
      description="Move a candidate to a new stage in the hiring pipeline."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button icon={mode === "edit" ? Pencil : Kanban} onClick={handleSubmit(submit)}>
            {mode === "edit" ? "Save changes" : "Update Pipeline"}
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
          <Select label="Status" required options={STATUS_OPTIONS} error={errors.status?.message} {...register("status", { required: "Required" })} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select label="Recruiter" placeholder="Assign recruiter" options={recruitersData.map((r) => ({ value: r.id, label: r.name }))} {...register("recruiterId")} />
          <Input label="Updated on" type="date" required error={errors.updatedOn?.message} {...register("updatedOn", { required: "Required" })} />
        </div>
      </form>
    </Modal>
  );
}

function PipelineDetailModal({ open, onClose, record }) {
  if (!record) return null;
  const candidate = candidatesById[record.candidateId];
  const job = jobsById[record.jobId];
  const recruiter = recruitersById[record.recruiterId];

  return (
    <Modal open={open} onClose={onClose} title="Pipeline Details" size="md">
      <div className="space-y-5">
        <div className="flex items-center justify-between rounded-xl border border-border bg-gray-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div className="flex items-center gap-3">
            <Avatar src={candidate?.avatar} name={candidate?.name} size="lg" className="h-12 w-12" />
            <div>
              <p className="text-sm font-semibold text-ink dark:text-slate-100">{candidate?.name || "Unknown"}</p>
              <p className="text-xs text-muted">{job?.title}</p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <Badge tone={STAGE_TONE[record.stage] || "default"}>{record.stage}</Badge>
            <Badge tone={STATUS_TONE[record.status] || "default"}>{record.status}</Badge>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-border p-3 dark:border-slate-800">
            <p className="inline-flex items-center gap-1 text-[11px] text-muted"><UserCog className="h-3 w-3" /> Recruiter</p>
            <p className="mt-0.5 text-sm font-medium text-ink dark:text-slate-100">{recruiter?.name || "Unassigned"}</p>
          </div>
          <div className="rounded-lg border border-border p-3 dark:border-slate-800">
            <p className="text-[11px] text-muted">Updated on</p>
            <p className="mt-0.5 text-sm font-medium text-ink dark:text-slate-100">{record.updatedOn}</p>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default function PipelinePage() {
  const [pipeline, setPipeline] = useState(pipelineSeed);
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState("");

  const [viewRecord, setViewRecord] = useState(null);
  const [formModal, setFormModal] = useState({ open: false, mode: "add", record: null });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return pipeline.filter((p) => {
      const candidate = candidatesById[p.candidateId];
      const matchesSearch = !q || candidate?.name?.toLowerCase().includes(q);
      const matchesStage = !stageFilter || p.stage === stageFilter;
      return matchesSearch && matchesStage;
    });
  }, [pipeline, search, stageFilter]);

  const openAdd = () => setFormModal({ open: true, mode: "add", record: null });
  const openEdit = (record) => setFormModal({ open: true, mode: "edit", record });
  const closeForm = () => setFormModal({ open: false, mode: "add", record: null });

  const handleFormSubmit = (values) => {
    if (formModal.mode === "edit") {
      setPipeline((prev) => prev.map((p) => (p.id === formModal.record.id ? { ...p, ...values } : p)));
      toast.success("Pipeline updated");
    } else {
      const newRecord = { id: nextId(pipeline, "p"), ...values };
      setPipeline((prev) => [newRecord, ...prev]);
      toast.success("Pipeline record added");
    }
    closeForm();
  };

  const confirmDelete = () => {
    setPipeline((prev) => prev.filter((p) => p.id !== deleteTarget.id));
    toast.success("Pipeline record deleted");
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
      {
        id: "status",
        header: "Status",
        accessorKey: "status",
        cell: ({ getValue }) => <Badge tone={STATUS_TONE[getValue()] || "default"}>{getValue()}</Badge>,
      },
      { id: "updatedOn", header: "Updated On", accessorKey: "updatedOn", cell: ({ getValue }) => <span className="text-sm text-ink dark:text-slate-100">{getValue()}</span> },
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
            onView={() => setViewRecord(row.original)}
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
        title="Recruitment Pipeline"
        subtitle="Visualize where every candidate stands in the hiring process"
        actions={
          <Button icon={Kanban} onClick={openAdd}>
            Update Pipeline
          </Button>
        }
      />

      <Card>
        <TableToolbar search={search} onSearchChange={setSearch} placeholder="Search by candidate name...">
          <Select value={stageFilter} onChange={(e) => setStageFilter(e.target.value)} placeholder="All stages" options={STAGE_OPTIONS} containerClassName="w-40" />
        </TableToolbar>

        {pipeline.length === 0 ? (
          <EmptyState icon={Inbox} title="No pipeline records" description="Add a candidate to the pipeline." actionLabel="Update Pipeline" onAction={openAdd} />
        ) : (
          <DataTable
            columns={columns}
            data={filtered}
            emptyTitle="No records match your filters"
            emptyDescription="Try a different search term or clear your filters."
            pageSize={6}
          />
        )}
      </Card>

      <PipelineFormModal
        open={formModal.open}
        mode={formModal.mode}
        initialValues={
          formModal.mode === "edit" && formModal.record
            ? formModal.record
            : { candidateId: "", jobId: "", stage: "Applied", status: "Active", updatedOn: new Date().toISOString().slice(0, 10), recruiterId: "" }
        }
        onClose={closeForm}
        onSubmit={handleFormSubmit}
      />

      <PipelineDetailModal open={!!viewRecord} onClose={() => setViewRecord(null)} record={viewRecord} />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Remove this pipeline record?"
        description="This will permanently remove this candidate's pipeline entry. This action cannot be undone."
        confirmLabel="Delete Record"
      />
    </div>
  );
}
