import { CheckCircle2, XCircle, Loader2 } from "lucide-react";

const styles = {
  PROCESSING: "bg-amber-100 text-amber-800 border-amber-200 animate-pulse",
  SUCCESS: "bg-emerald-100 text-emerald-800 border-emerald-200",
  FAILED: "bg-red-600 text-white border-red-600",
};

const icons = {
  PROCESSING: <Loader2 size={12} className="animate-spin" aria-hidden="true" />,
  SUCCESS: <CheckCircle2 size={12} aria-hidden="true" />,
  FAILED: <XCircle size={12} aria-hidden="true" />,
};

export const TransactionStatusBadge = ({ status }) => (
  <span
    data-testid={`transaction-status-badge-${status?.toLowerCase()}`}
    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border transition-colors ${styles[status] || "bg-slate-100 text-slate-600 border-slate-200"}`}
  >
    {icons[status]}
    {status}
  </span>
);
