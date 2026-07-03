import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { UserCheck, Pencil, MapPin, Laptop, FileCheck2, GraduationCap, Inbox } from "lucide-react";

import onboardingSeed from "../../data/onboarding.json";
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

const STATUS_OPTIONS = ["Pending", "In Progress", "Completed"].map((s) => ({ value: s, label: s }));
const STATUS_TONE = { Pending: "warning", "In Progress": "info", Completed: "success" };
const YES_NO = [
  { value: "true", label: "Yes" },
  { value: "false", label: "No" },
];

function OnboardingFormModal({ open, onClose, onSubmit, initialValues, mode }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ values: initialValues });

  const submit = (values) => {
    onSubmit({
      ...values,
      documentsVerified: values.documentsVerified === "true" || values.documentsVerified === true,
      laptopIssued: values.laptopIssued === "true" || values.laptopIssued === true,
      orientationCompleted: values.orientationCompleted === "true" || values.orientationCompleted === true,
    });
    reset();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={mode === "edit" ? "Edit Onboarding Record" : "Start Onboarding"}
      description={mode === "edit" ? "Update this new hire's onboarding checklist." : "Kick off onboarding for a new hire."}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button icon={mode === "edit" ? Pencil : UserCheck} onClick={handleSubmit(submit)}>
            {mode === "edit" ? "Save changes" : "Start Onboarding"}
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
          <Input label="Employee ID" required error={errors.employeeId?.message} {...register("employeeId", { required: "Required" })} />
          <Input label="Joining date" type="date" required error={errors.joiningDate?.message} {...register("joiningDate", { required: "Required" })} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Manager" required error={errors.manager?.message} {...register("manager", { required: "Required" })} />
          <Input label="Department" required error={errors.department?.message} {...register("department", { required: "Required" })} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Work location" {...register("workLocation")} />
          <Select label="Status" required options={STATUS_OPTIONS} error={errors.status?.message} {...register("status", { required: "Required" })} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Select label="Documents verified" options={YES_NO} {...register("documentsVerified")} />
          <Select label="Laptop issued" options={YES_NO} {...register("laptopIssued")} />
          <Select label="Orientation completed" options={YES_NO} {...register("orientationCompleted")} />
        </div>
      </form>
    </Modal>
  );
}

function OnboardingDetailModal({ open, onClose, record }) {
  if (!record) return null;
  const candidate = candidatesById[record.candidateId];
  const job = jobsById[record.jobId];

  const checklist = [
    { label: "Documents verified", done: record.documentsVerified, icon: FileCheck2 },
    { label: "Laptop issued", done: record.laptopIssued, icon: Laptop },
    { label: "Orientation completed", done: record.orientationCompleted, icon: GraduationCap },
  ];

  return (
    <Modal open={open} onClose={onClose} title="Onboarding Details" size="md">
      <div className="space-y-5">
        <div className="flex items-center justify-between rounded-xl border border-border bg-gray-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div className="flex items-center gap-3">
            <Avatar src={candidate?.avatar} name={candidate?.name} size="lg" className="h-12 w-12" />
            <div>
              <p className="text-sm font-semibold text-ink dark:text-slate-100">{candidate?.name || "Unknown"}</p>
              <p className="text-xs text-muted">{job?.title} · {record.employeeId}</p>
            </div>
          </div>
          <Badge tone={STATUS_TONE[record.status] || "default"}>{record.status}</Badge>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-border p-3 dark:border-slate-800">
            <p className="text-[11px] text-muted">Joining date</p>
            <p className="mt-0.5 text-sm font-medium text-ink dark:text-slate-100">{record.joiningDate}</p>
          </div>
          <div className="rounded-lg border border-border p-3 dark:border-slate-800">
            <p className="text-[11px] text-muted">Manager</p>
            <p className="mt-0.5 text-sm font-medium text-ink dark:text-slate-100">{record.manager}</p>
          </div>
          <div className="rounded-lg border border-border p-3 dark:border-slate-800">
            <p className="inline-flex items-center gap-1 text-[11px] text-muted"><MapPin className="h-3 w-3" /> Location</p>
            <p className="mt-0.5 text-sm font-medium text-ink dark:text-slate-100">{record.workLocation}</p>
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Onboarding checklist</p>
          <div className="space-y-2">
            {checklist.map(({ label, done, icon: Icon }) => (
              <div key={label} className="flex items-center justify-between rounded-lg border border-border p-3 dark:border-slate-800">
                <span className="inline-flex items-center gap-2 text-sm text-ink dark:text-slate-100">
                  <Icon className="h-4 w-4 text-muted" /> {label}
                </span>
                <Badge tone={done ? "success" : "default"}>{done ? "Done" : "Pending"}</Badge>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default function OnboardingPage() {
  const [records, setRecords] = useState(onboardingSeed);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [viewRecord, setViewRecord] = useState(null);
  const [formModal, setFormModal] = useState({ open: false, mode: "add", record: null });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((r) => {
      const candidate = candidatesById[r.candidateId];
      const matchesSearch = !q || candidate?.name?.toLowerCase().includes(q) || r.employeeId?.toLowerCase().includes(q);
      const matchesStatus = !statusFilter || r.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [records, search, statusFilter]);

  const openAdd = () => setFormModal({ open: true, mode: "add", record: null });
  const openEdit = (record) => setFormModal({ open: true, mode: "edit", record });
  const closeForm = () => setFormModal({ open: false, mode: "add", record: null });

  const handleFormSubmit = (values) => {
    if (formModal.mode === "edit") {
      setRecords((prev) => prev.map((r) => (r.id === formModal.record.id ? { ...r, ...values } : r)));
      toast.success("Onboarding record updated");
    } else {
      const newRecord = { id: nextId(records, "on"), ...values };
      setRecords((prev) => [newRecord, ...prev]);
      toast.success("Onboarding started");
    }
    closeForm();
  };

  const confirmDelete = () => {
    setRecords((prev) => prev.filter((r) => r.id !== deleteTarget.id));
    toast.success("Onboarding record deleted");
    setDeleteTarget(null);
  };

  const columns = useMemo(
    () => [
      {
        id: "candidate",
        header: "New Hire",
        accessorFn: (row) => candidatesById[row.candidateId]?.name || "",
        cell: ({ row }) => {
          const candidate = candidatesById[row.original.candidateId];
          return (
            <div className="flex items-center gap-3">
              <Avatar src={candidate?.avatar} name={candidate?.name} size="md" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink dark:text-slate-100">{candidate?.name || "Unknown"}</p>
                <p className="truncate text-xs text-muted">{row.original.employeeId}</p>
              </div>
            </div>
          );
        },
      },
      {
        id: "job",
        header: "Role",
        accessorFn: (row) => jobsById[row.jobId]?.title || "",
        cell: ({ row }) => <span className="text-sm text-ink dark:text-slate-100">{jobsById[row.original.jobId]?.title || "—"}</span>,
      },
      { id: "manager", header: "Manager", accessorKey: "manager", cell: ({ getValue }) => <span className="text-sm text-ink dark:text-slate-100">{getValue()}</span> },
      { id: "joiningDate", header: "Joining Date", accessorKey: "joiningDate", cell: ({ getValue }) => <span className="text-sm text-ink dark:text-slate-100">{getValue()}</span> },
      {
        id: "checklist",
        header: "Checklist",
        enableSorting: false,
        cell: ({ row }) => {
          const r = row.original;
          const done = [r.documentsVerified, r.laptopIssued, r.orientationCompleted].filter(Boolean).length;
          return <span className="text-sm text-ink dark:text-slate-100">{done}/3 complete</span>;
        },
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
        title="Onboarding"
        subtitle="Track onboarding progress for every new hire"
        actions={
          <Button icon={UserCheck} onClick={openAdd}>
            Start Onboarding
          </Button>
        }
      />

      <Card>
        <TableToolbar search={search} onSearchChange={setSearch} placeholder="Search by name or employee ID...">
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} placeholder="All statuses" options={STATUS_OPTIONS} containerClassName="w-40" />
        </TableToolbar>

        {records.length === 0 ? (
          <EmptyState icon={Inbox} title="No onboarding records" description="Start onboarding a new hire." actionLabel="Start Onboarding" onAction={openAdd} />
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

      <OnboardingFormModal
        open={formModal.open}
        mode={formModal.mode}
        initialValues={
          formModal.mode === "edit" && formModal.record
            ? {
                ...formModal.record,
                documentsVerified: String(formModal.record.documentsVerified),
                laptopIssued: String(formModal.record.laptopIssued),
                orientationCompleted: String(formModal.record.orientationCompleted),
              }
            : {
                candidateId: "",
                jobId: "",
                employeeId: "",
                joiningDate: "",
                manager: "",
                department: "",
                workLocation: "",
                documentsVerified: "false",
                laptopIssued: "false",
                orientationCompleted: "false",
                status: "Pending",
              }
        }
        onClose={closeForm}
        onSubmit={handleFormSubmit}
      />

      <OnboardingDetailModal open={!!viewRecord} onClose={() => setViewRecord(null)} record={viewRecord} />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete this onboarding record?"
        description="This will permanently remove this onboarding record. This action cannot be undone."
        confirmLabel="Delete Record"
      />
    </div>
  );
}
