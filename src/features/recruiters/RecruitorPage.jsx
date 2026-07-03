import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { UserPlus, Pencil, Briefcase, Award, Mail, Inbox } from "lucide-react";

import recruitersSeed from "../../data/recruiters.json";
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
import Select from "../../components/ui/Select";
import Input from "../../components/ui/Input";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";

const STATUS_OPTIONS = ["Active", "On Leave", "Inactive"].map((s) => ({ value: s, label: s }));
const STATUS_TONE = { Active: "success", "On Leave": "warning", Inactive: "default" };

function RecruiterFormModal({ open, onClose, onSubmit, initialValues, mode }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ values: initialValues });

  const submit = (values) => {
    onSubmit({ ...values, openJobs: Number(values.openJobs) || 0, placementsThisYear: Number(values.placementsThisYear) || 0 });
    reset();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === "edit" ? "Edit Recruiter" : "Add Recruiter"}
      description={mode === "edit" ? "Update this recruiter's profile." : "Add a new member to your recruiting team."}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button icon={mode === "edit" ? Pencil : UserPlus} onClick={handleSubmit(submit)}>
            {mode === "edit" ? "Save changes" : "Add Recruiter"}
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
          <Input label="Title" required error={errors.title?.message} {...register("title", { required: "Required" })} />
          <Input label="Department" required error={errors.department?.message} {...register("department", { required: "Required" })} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input label="Open jobs" type="number" min="0" {...register("openJobs")} />
          <Input label="Placements this year" type="number" min="0" {...register("placementsThisYear")} />
          <Select label="Status" required options={STATUS_OPTIONS} error={errors.status?.message} {...register("status", { required: "Required" })} />
        </div>
      </form>
    </Modal>
  );
}

function RecruiterDetailModal({ open, onClose, recruiter }) {
  if (!recruiter) return null;
  return (
    <Modal open={open} onClose={onClose} title="Recruiter Profile" size="md">
      <div className="space-y-5">
        <div className="flex items-center justify-between rounded-xl border border-border bg-gray-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div className="flex items-center gap-3">
            <Avatar src={recruiter.avatar} name={recruiter.name} size="lg" className="h-14 w-14" />
            <div>
              <p className="text-base font-semibold text-ink dark:text-slate-100">{recruiter.name}</p>
              <p className="text-sm text-muted">{recruiter.title}</p>
              <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted"><Mail className="h-3 w-3" /> {recruiter.email}</p>
            </div>
          </div>
          <Badge tone={STATUS_TONE[recruiter.status] || "default"}>{recruiter.status}</Badge>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-border p-3.5 dark:border-slate-800">
            <p className="text-[11px] text-muted">Department</p>
            <p className="mt-0.5 text-sm font-medium text-ink dark:text-slate-100">{recruiter.department}</p>
          </div>
          <div className="rounded-lg border border-border p-3.5 dark:border-slate-800">
            <p className="inline-flex items-center gap-1 text-[11px] text-muted"><Briefcase className="h-3 w-3" /> Open jobs</p>
            <p className="mt-0.5 text-sm font-medium text-ink dark:text-slate-100">{recruiter.openJobs}</p>
          </div>
          <div className="rounded-lg border border-border p-3.5 dark:border-slate-800">
            <p className="inline-flex items-center gap-1 text-[11px] text-muted"><Award className="h-3 w-3" /> Placements (YTD)</p>
            <p className="mt-0.5 text-sm font-medium text-ink dark:text-slate-100">{recruiter.placementsThisYear}</p>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default function RecruiterPage() {
  const [recruiters, setRecruiters] = useState(recruitersSeed);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [viewRecruiter, setViewRecruiter] = useState(null);
  const [formModal, setFormModal] = useState({ open: false, mode: "add", recruiter: null });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return recruiters.filter((r) => {
      const matchesSearch = !q || r.name.toLowerCase().includes(q) || r.email.toLowerCase().includes(q) || r.department?.toLowerCase().includes(q);
      const matchesStatus = !statusFilter || r.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [recruiters, search, statusFilter]);

  const openAdd = () => setFormModal({ open: true, mode: "add", recruiter: null });
  const openEdit = (recruiter) => setFormModal({ open: true, mode: "edit", recruiter });
  const closeForm = () => setFormModal({ open: false, mode: "add", recruiter: null });

  const handleFormSubmit = (values) => {
    if (formModal.mode === "edit") {
      setRecruiters((prev) => prev.map((r) => (r.id === formModal.recruiter.id ? { ...r, ...values } : r)));
      toast.success("Recruiter updated");
    } else {
      const newRecruiter = { id: nextId(recruiters, "r"), avatar: "", ...values };
      setRecruiters((prev) => [newRecruiter, ...prev]);
      toast.success("Recruiter added");
    }
    closeForm();
  };

  const confirmDelete = () => {
    setRecruiters((prev) => prev.filter((r) => r.id !== deleteTarget.id));
    toast.success("Recruiter deleted");
    setDeleteTarget(null);
  };

  const columns = useMemo(
    () => [
      {
        id: "name",
        header: "Recruiter",
        accessorKey: "name",
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <Avatar src={row.original.avatar} name={row.original.name} size="md" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-ink dark:text-slate-100">{row.original.name}</p>
              <p className="truncate text-xs text-muted">{row.original.title}</p>
            </div>
          </div>
        ),
      },
      { id: "department", header: "Department", accessorKey: "department", cell: ({ getValue }) => <span className="text-sm text-ink dark:text-slate-100">{getValue()}</span> },
      { id: "openJobs", header: "Open Jobs", accessorKey: "openJobs", cell: ({ getValue }) => <span className="text-sm text-ink dark:text-slate-100">{getValue()}</span> },
      { id: "placements", header: "Placements", accessorKey: "placementsThisYear", cell: ({ getValue }) => <span className="text-sm text-ink dark:text-slate-100">{getValue()}</span> },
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
            onView={() => setViewRecruiter(row.original)}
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
        title="Recruiters"
        subtitle="Manage your recruiting team and track their performance"
        actions={
          <Button icon={UserPlus} onClick={openAdd}>
            Add Recruiter
          </Button>
        }
      />

      <Card>
        <TableToolbar search={search} onSearchChange={setSearch} placeholder="Search by name, email, or department...">
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} placeholder="All statuses" options={STATUS_OPTIONS} containerClassName="w-40" />
        </TableToolbar>

        {recruiters.length === 0 ? (
          <EmptyState icon={Inbox} title="No recruiters yet" description="Add a recruiter to your team." actionLabel="Add Recruiter" onAction={openAdd} />
        ) : (
          <DataTable
            columns={columns}
            data={filtered}
            emptyTitle="No recruiters match your filters"
            emptyDescription="Try a different search term or clear your filters."
            pageSize={6}
          />
        )}
      </Card>

      <RecruiterFormModal
        open={formModal.open}
        mode={formModal.mode}
        initialValues={
          formModal.mode === "edit" && formModal.recruiter
            ? formModal.recruiter
            : { name: "", email: "", title: "", department: "", openJobs: 0, placementsThisYear: 0, status: "Active" }
        }
        onClose={closeForm}
        onSubmit={handleFormSubmit}
      />

      <RecruiterDetailModal open={!!viewRecruiter} onClose={() => setViewRecruiter(null)} recruiter={viewRecruiter} />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete this recruiter?"
        description={`This will permanently remove "${deleteTarget?.name}" from your team. This action cannot be undone.`}
        confirmLabel="Delete Recruiter"
      />
    </div>
  );
}
