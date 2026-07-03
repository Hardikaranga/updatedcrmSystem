import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { FileSignature, Pencil, IndianRupee, CalendarDays, Inbox } from "lucide-react";

import offersSeed from "../../data/offers.json";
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

const STATUS_OPTIONS = ["Draft", "Sent", "Accepted", "Declined", "Expired"].map((s) => ({ value: s, label: s }));
const STATUS_TONE = { Draft: "default", Sent: "info", Accepted: "success", Declined: "danger", Expired: "warning" };

function OfferFormModal({ open, onClose, onSubmit, initialValues, mode }) {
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
      title={mode === "edit" ? "Edit Offer" : "Create Offer"}
      description={mode === "edit" ? "Update this offer's details." : "Create a new offer for a candidate."}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button icon={mode === "edit" ? Pencil : FileSignature} onClick={handleSubmit(submit)}>
            {mode === "edit" ? "Save changes" : "Create Offer"}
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
          <Input label="Designation" required error={errors.designation?.message} {...register("designation", { required: "Required" })} />
          <Input label="CTC" placeholder="e.g. ₹24,00,000" required error={errors.ctc?.message} {...register("ctc", { required: "Required" })} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Joining date" type="date" required error={errors.joiningDate?.message} {...register("joiningDate", { required: "Required" })} />
          <Select label="Status" required options={STATUS_OPTIONS} error={errors.status?.message} {...register("status", { required: "Required" })} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Issued on" type="date" {...register("issuedOn")} />
          <Input label="Expires on" type="date" {...register("expiresOn")} />
        </div>
      </form>
    </Modal>
  );
}

function OfferDetailModal({ open, onClose, offer }) {
  if (!offer) return null;
  const candidate = candidatesById[offer.candidateId];
  const job = jobsById[offer.jobId];

  return (
    <Modal open={open} onClose={onClose} title="Offer Details" size="md">
      <div className="space-y-5">
        <div className="flex items-center justify-between rounded-xl border border-border bg-gray-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div className="flex items-center gap-3">
            <Avatar src={candidate?.avatar} name={candidate?.name} size="lg" className="h-12 w-12" />
            <div>
              <p className="text-sm font-semibold text-ink dark:text-slate-100">{candidate?.name || "Unknown"}</p>
              <p className="text-xs text-muted">{offer.designation}</p>
            </div>
          </div>
          <Badge tone={STATUS_TONE[offer.status] || "default"}>{offer.status}</Badge>
        </div>

        <div className="rounded-lg border border-border p-3.5 dark:border-slate-800">
          <p className="text-[11px] text-muted">Job opening</p>
          <p className="mt-0.5 text-sm font-medium text-ink dark:text-slate-100">{job?.title || "—"}</p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-border p-3 dark:border-slate-800">
            <p className="inline-flex items-center gap-1 text-[11px] text-muted"><IndianRupee className="h-3 w-3" /> CTC</p>
            <p className="mt-0.5 text-sm font-medium text-ink dark:text-slate-100">{offer.ctc}</p>
          </div>
          <div className="rounded-lg border border-border p-3 dark:border-slate-800">
            <p className="inline-flex items-center gap-1 text-[11px] text-muted"><CalendarDays className="h-3 w-3" /> Joining date</p>
            <p className="mt-0.5 text-sm font-medium text-ink dark:text-slate-100">{offer.joiningDate}</p>
          </div>
          <div className="rounded-lg border border-border p-3 dark:border-slate-800">
            <p className="text-[11px] text-muted">Issued / Expires</p>
            <p className="mt-0.5 text-sm font-medium text-ink dark:text-slate-100">{offer.issuedOn || "—"} → {offer.expiresOn || "—"}</p>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default function OfferPage() {
  const [offers, setOffers] = useState(offersSeed);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [viewOffer, setViewOffer] = useState(null);
  const [formModal, setFormModal] = useState({ open: false, mode: "add", offer: null });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return offers.filter((o) => {
      const candidate = candidatesById[o.candidateId];
      const matchesSearch = !q || candidate?.name?.toLowerCase().includes(q) || o.designation?.toLowerCase().includes(q);
      const matchesStatus = !statusFilter || o.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [offers, search, statusFilter]);

  const openAdd = () => setFormModal({ open: true, mode: "add", offer: null });
  const openEdit = (offer) => setFormModal({ open: true, mode: "edit", offer });
  const closeForm = () => setFormModal({ open: false, mode: "add", offer: null });

  const handleFormSubmit = (values) => {
    if (formModal.mode === "edit") {
      setOffers((prev) => prev.map((o) => (o.id === formModal.offer.id ? { ...o, ...values } : o)));
      toast.success("Offer updated");
    } else {
      const newOffer = { id: nextId(offers, "o"), ...values };
      setOffers((prev) => [newOffer, ...prev]);
      toast.success("Offer created");
    }
    closeForm();
  };

  const confirmDelete = () => {
    setOffers((prev) => prev.filter((o) => o.id !== deleteTarget.id));
    toast.success("Offer deleted");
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
                <p className="truncate text-xs text-muted">{row.original.designation}</p>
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
      { id: "ctc", header: "CTC", accessorKey: "ctc", cell: ({ getValue }) => <span className="text-sm text-ink dark:text-slate-100">{getValue()}</span> },
      { id: "joiningDate", header: "Joining Date", accessorKey: "joiningDate", cell: ({ getValue }) => <span className="text-sm text-ink dark:text-slate-100">{getValue()}</span> },
      {
        id: "status",
        header: "Status",
        accessorKey: "status",
        cell: ({ getValue }) => <Badge tone={STATUS_TONE[getValue()] || "default"}>{getValue()}</Badge>,
      },
      {
        id: "expiresOn",
        header: "Expires On",
        accessorKey: "expiresOn",
        cell: ({ getValue }) => <span className="text-sm text-ink dark:text-slate-100">{getValue() || "—"}</span>,
      },
      {
        id: "actions",
        header: "Actions",
        enableSorting: false,
        cell: ({ row }) => (
          <RowActions
            onView={() => setViewOffer(row.original)}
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
        title="Offers"
        subtitle="Create, track, and manage offer letters for your candidates"
        actions={
          <Button icon={FileSignature} onClick={openAdd}>
            Create Offer
          </Button>
        }
      />

      <Card>
        <TableToolbar search={search} onSearchChange={setSearch} placeholder="Search by candidate or designation...">
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} placeholder="All statuses" options={STATUS_OPTIONS} containerClassName="w-40" />
        </TableToolbar>

        {offers.length === 0 ? (
          <EmptyState icon={Inbox} title="No offers yet" description="Create an offer to get started." actionLabel="Create Offer" onAction={openAdd} />
        ) : (
          <DataTable
            columns={columns}
            data={filtered}
            emptyTitle="No offers match your filters"
            emptyDescription="Try a different search term or clear your filters."
            pageSize={6}
          />
        )}
      </Card>

      <OfferFormModal
        open={formModal.open}
        mode={formModal.mode}
        initialValues={
          formModal.mode === "edit" && formModal.offer
            ? { ...formModal.offer, issuedOn: formModal.offer.issuedOn || "", expiresOn: formModal.offer.expiresOn || "" }
            : { candidateId: "", jobId: "", designation: "", ctc: "", joiningDate: "", status: "Draft", issuedOn: "", expiresOn: "" }
        }
        onClose={closeForm}
        onSubmit={handleFormSubmit}
      />

      <OfferDetailModal open={!!viewOffer} onClose={() => setViewOffer(null)} offer={viewOffer} />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete this offer?"
        description="This will permanently remove this offer record. This action cannot be undone."
        confirmLabel="Delete Offer"
      />
    </div>
  );
}
