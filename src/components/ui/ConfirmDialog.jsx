import { AlertTriangle } from "lucide-react";
import Modal from "./Modal";
import Button from "./Button";

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = "Are you sure?",
  description = "This action cannot be undone.",
  confirmLabel = "Confirm",
  variant = "danger",
  loading = false,
}) {
  return (
    <Modal open={open} onClose={onClose} size="sm" title="">
      <div className="flex flex-col items-center text-center gap-3 -mt-2">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-full ${
            variant === "danger" ? "bg-red-100 text-danger dark:bg-red-950/50" : "bg-primary-100 text-primary-700 dark:bg-primary-950/50 dark:text-primary-300"
          }`}
        >
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h3 className="text-base font-semibold text-ink dark:text-slate-100">{title}</h3>
        <p className="text-sm text-muted">{description}</p>
        <div className="mt-3 flex w-full gap-3">
          <Button variant="secondary" className="flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant={variant === "danger" ? "danger" : "primary"}
            className="flex-1"
            onClick={onConfirm}
            loading={loading}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
