import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, SendHorizonal } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { PageHeader } from "../components/layout/Layout";
import { TransactionStatusBadge } from "../components/TransactionStatusBadge";
import { useTransactionSocket } from "../context/WebSocketContext";
import { TransactionsApi, apiError } from "../lib/api";
import { formatMoney } from "../lib/format";

export default function NewTransaction() {
  const { connected, subscribeToTransaction } = useTransactionSocket();
  const [form, setForm] = useState({ accountFrom: "", accountTo: "", pin: "", amount: "" });
  const [submitting, setSubmitting] = useState(false);
  const [live, setLive] = useState(null);
  const unsubRef = useRef(null);

  useEffect(() => () => unsubRef.current?.(), []);

  useEffect(() => {
    if (!connected || !live || live.status !== "PROCESSING" || !live.id || unsubRef.current) return;
    unsubRef.current = subscribeToTransaction(live.id, (payload) => {
      setLive((prev) => ({ ...prev, status: payload.status, message: payload.message }));
      if (payload.status === "SUCCESS") toast.success(payload.message || "Transfer completed");
      if (payload.status === "FAILED") toast.error(payload.message || "Transfer failed");
      if (payload.status !== "PROCESSING") {
        unsubRef.current?.();
        unsubRef.current = null;
      }
    });
  }, [connected, live, subscribeToTransaction]);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(form.pin)) return toast.error("PIN must be exactly 6 digits.");
    if (Number(form.amount) <= 0) return toast.error("Amount must be a positive number.");
    setSubmitting(true);
    unsubRef.current?.();
    unsubRef.current = null;
    try {
      const res = await TransactionsApi.initiate({
        accountFrom: Number(form.accountFrom),
        accountTo: Number(form.accountTo),
        pin: form.pin,
        amount: Number(form.amount),
      });
      const id = res.data?.id ?? res.data?.transactionId ?? null;
      setLive({
        id,
        status: "PROCESSING",
        accountFrom: Number(form.accountFrom),
        accountTo: Number(form.accountTo),
        amount: Number(form.amount),
        message: id ? "" : "Accepted for processing. Track the final status on the Transactions page.",
      });
      setForm({ accountFrom: "", accountTo: "", pin: "", amount: "" });
    } catch (err) {
      toast.error(apiError(err, "Could not initiate transfer."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10" data-testid="new-transaction-page">
      <PageHeader eyebrow="Transfers" title="Send money" subtitle="Initiate a transfer and watch it resolve live." />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <form onSubmit={onSubmit} className="bg-white border border-slate-200 rounded-lg p-6 space-y-4 h-fit" data-testid="transfer-form">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="from">From account</Label>
              <Input id="from" data-testid="transfer-from-input" type="number" placeholder="1024" value={form.accountFrom}
                onChange={(e) => setForm({ ...form, accountFrom: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="to">To account</Label>
              <Input id="to" data-testid="transfer-to-input" type="number" placeholder="2048" value={form.accountTo}
                onChange={(e) => setForm({ ...form, accountTo: e.target.value })} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="amount">Amount</Label>
            <Input id="amount" data-testid="transfer-amount-input" type="number" min="0.01" step="0.01" placeholder="250.00" value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="transfer-pin">6-digit PIN</Label>
            <Input id="transfer-pin" data-testid="transfer-pin-input" type="password" inputMode="numeric" maxLength={6} placeholder="••••••"
              value={form.pin} onChange={(e) => setForm({ ...form, pin: e.target.value.replace(/\D/g, "") })} />
          </div>
          <Button
            type="submit"
            disabled={submitting || !form.accountFrom || !form.accountTo || !form.amount || form.pin.length !== 6}
            className="w-full rounded-full bg-blue-600 hover:bg-blue-700 h-11"
            data-testid="transfer-submit-button"
          >
            <SendHorizonal size={16} aria-hidden="true" /> {submitting ? "Sending..." : "Send transfer"}
          </Button>
        </form>

        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500 mb-3">Live status</p>
          <AnimatePresence mode="wait">
            {live ? (
              <motion.div
                key={`${live.id}-${live.status}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="bg-white border border-slate-200 rounded-lg p-6"
                data-testid="live-transfer-card"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="font-mono text-sm text-slate-500">{live.id ? `Transaction #${live.id}` : "Transfer accepted"}</span>
                  <TransactionStatusBadge status={live.status} />
                </div>
                <div className="flex items-center gap-3 text-slate-900">
                  <span className="font-heading text-xl font-semibold tabular-nums">{live.accountFrom}</span>
                  <ArrowRight size={18} className="text-slate-400" aria-hidden="true" />
                  <span className="font-heading text-xl font-semibold tabular-nums">{live.accountTo}</span>
                </div>
                <p className="font-heading text-3xl font-semibold tracking-tight mt-3 tabular-nums" data-testid="live-transfer-amount">
                  {formatMoney(live.amount)}
                </p>
                {live.message && <p className="text-sm text-slate-500 mt-3" data-testid="live-transfer-message">{live.message}</p>}
                {live.status !== "PROCESSING" && (
                  <Button asChild variant="outline" size="sm" className="mt-4 rounded-full" data-testid="live-transfer-view-all-link">
                    <Link to="/transactions">View all transactions</Link>
                  </Button>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="border border-dashed border-slate-300 rounded-lg p-10 text-center"
                data-testid="live-transfer-empty-state"
              >
                <p className="text-sm text-slate-500">
                  Submit a transfer and its status will update here in real time — PROCESSING, then SUCCESS or FAILED.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
