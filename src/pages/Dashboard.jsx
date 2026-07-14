import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import {
  ArrowUpRight, Plus, Wallet, Eye, EyeOff, KeyRound,
  ShieldCheck, RotateCw, Landmark,
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "../components/ui/select";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "../components/ui/dialog";
import { PageHeader } from "../components/layout/Layout";
import { TransactionTable } from "../components/TransactionTable";
import { useAuth } from "../context/AuthContext";
import { AccountsApi, TransactionsApi, apiError } from "../lib/api";
import { formatMoney } from "../lib/format";

/* ---------------- Empty state ---------------- */
const NoAccountsState = () => (
  <div
    data-testid="dashboard-empty-state"
    className="max-w-2xl mx-auto text-center bg-white border border-slate-200 rounded-2xl p-10 sm:p-14"
  >
    <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center mx-auto mb-6">
      <Landmark className="text-blue-600" size={26} aria-hidden="true" />
    </div>
    <h2 className="font-heading text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
      Open your first SafeVault account
    </h2>
    <p className="text-sm text-slate-500 mt-3 max-w-md mx-auto">
      You don't have any accounts yet. Create one to start moving money, tracking transactions in real time,
      and unlocking the rest of your dashboard.
    </p>
    <Button
      asChild
      size="lg"
      className="mt-8 rounded-full bg-slate-900 hover:bg-slate-800 h-12 px-6"
      data-testid="dashboard-create-account-cta"
    >
      <Link to="/accounts/create"><Plus size={16} aria-hidden="true" /> Create your first account</Link>
    </Button>
  </div>
);

/* ---------------- Flip card ---------------- */
const AccountFlipCard = ({ accountId, holderName, accountType, balance, showingBalance, onFlipBack }) => (
  <div
    data-testid="account-card"
    className="[perspective:1600px]"
  >
    <div
      className={`relative w-full min-h-[300px] rounded-2xl transition-transform duration-700 [transform-style:preserve-3d] ${
        showingBalance ? "[transform:rotateY(180deg)]" : ""
      }`}
    >
      {/* FRONT */}
      <div className="absolute inset-0 [backface-visibility:hidden] rounded-2xl overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-blue-900 text-white p-6 sm:p-8 shadow-lg">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-slate-300">SafeVault</p>
            <p className="font-heading text-lg font-medium mt-1">
              {accountType ? accountType.replace(/_/g, " ") : "Account"}
            </p>
          </div>
          <ShieldCheck size={26} className="text-blue-300" aria-hidden="true" />
        </div>
        <div className="mt-10">
          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-slate-400">Account ID</p>
          <p className="font-heading text-3xl sm:text-4xl font-semibold tracking-wider tabular-nums mt-1" data-testid="account-card-id">
            {String(accountId).padStart(6, "•")}
          </p>
        </div>
        <div className="mt-6 flex items-end justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-slate-400">Holder</p>
            <p className="text-sm text-white/90 mt-0.5" data-testid="account-card-holder">{holderName || "—"}</p>
          </div>
          <p className="text-xs text-slate-400 italic">Tap "Show balance" to reveal</p>
        </div>
      </div>

      {/* BACK */}
      <div className="absolute inset-0 [transform:rotateY(180deg)] [backface-visibility:hidden] rounded-2xl overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-slate-900 text-white p-6 sm:p-8 shadow-lg">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-blue-100">Available balance</p>
            <p className="font-heading text-4xl sm:text-5xl font-semibold tracking-tight tabular-nums mt-3" data-testid="account-card-balance">
              {formatMoney(balance || 0)}
            </p>
          </div>
          <Wallet size={26} className="text-blue-200" aria-hidden="true" />
        </div>
        <div className="mt-8 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-blue-100">Account</p>
            <p className="font-heading text-lg font-medium mt-0.5" data-testid="account-card-back-id">#{accountId}</p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={onFlipBack}
            className="rounded-full bg-white/10 text-white hover:bg-white/20 border border-white/20"
            data-testid="account-card-hide-balance-button"
          >
            <EyeOff size={14} aria-hidden="true" /> Hide balance
          </Button>
        </div>
      </div>
    </div>
  </div>
);

/* ---------------- PIN modal ---------------- */
const PinDialog = ({ open, onOpenChange, onSubmit, loading, accountId }) => {
  const [pin, setPin] = useState("");
  useEffect(() => { if (!open) setPin(""); }, [open]);

  const submit = (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(pin)) {
      toast.error("PIN must be exactly 6 digits.");
      return;
    }
    onSubmit(pin);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-testid="pin-dialog">
        <DialogHeader>
          <DialogTitle className="font-heading tracking-tight">Reveal balance</DialogTitle>
          <DialogDescription>
            Enter the 6-digit PIN for account #{accountId} to view its balance.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4" data-testid="pin-dialog-form">
          <div className="space-y-2">
            <Label htmlFor="dashboard-pin" className="flex items-center gap-1.5">
              <KeyRound size={12} aria-hidden="true" /> PIN
            </Label>
            <Input
              id="dashboard-pin"
              autoFocus
              type="password"
              inputMode="numeric"
              maxLength={6}
              placeholder="••••••"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
              data-testid="pin-dialog-input"
            />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              data-testid="pin-dialog-cancel-button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading || pin.length !== 6}
              className="bg-slate-900 hover:bg-slate-800"
              data-testid="pin-dialog-submit-button"
            >
              {loading ? "Verifying..." : "Show balance"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

/* ---------------- Recent transactions ---------------- */
const RecentTransactions = ({ accountId }) => {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!accountId) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    TransactionsApi.list({ id: accountId, page: 0, size: 5 })
      .then((res) => {
        if (cancelled) return;
        const data = res.data;
        setRows(Array.isArray(data) ? data : data?.content || []);
      })
      .catch((e) => !cancelled && setError(apiError(e, "Could not load recent transactions.")))
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [accountId, refreshKey]);

  return (
    <div data-testid="recent-transactions-section">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-heading text-lg font-medium tracking-tight text-slate-900">Recent activity</h2>
          <p className="text-xs text-slate-500 mt-0.5">Latest transactions for account #{accountId}.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setRefreshKey((k) => k + 1)}
            className="text-slate-600"
            data-testid="recent-transactions-refresh-button"
          >
            <RotateCw size={13} aria-hidden="true" /> Refresh
          </Button>
          <Link
            to="/transactions"
            className="text-sm text-blue-600 font-medium hover:underline"
            data-testid="dashboard-view-all-transactions-link"
          >
            View all
          </Link>
        </div>
      </div>
      {error ? (
        <div className="bg-white border border-slate-200 rounded-lg p-8 text-center" data-testid="recent-transactions-error">
          <p className="text-sm text-slate-500">{error}</p>
        </div>
      ) : loading ? (
        <div className="bg-white border border-slate-200 rounded-lg p-8 text-center" data-testid="recent-transactions-loading">
          <p className="text-sm text-slate-500">Loading recent transactions…</p>
        </div>
      ) : (
        <TransactionTable transactions={rows} emptyMessage="No transactions on this account yet." />
      )}
    </div>
  );
};

/* ---------------- Page ---------------- */
export default function Dashboard() {
  const { user } = useAuth();
  const accounts = useMemo(() => (Array.isArray(user?.accounts) ? user.accounts : []), [user]);
  const holderName = user?.name || user?.username || "";

  const [selectedId, setSelectedId] = useState(() => (accounts[0] ? String(accounts[0]) : ""));
  const [details, setDetails] = useState(null); // { accountId, accountType, balance, accountHolderName, userId }
  const [showingBalance, setShowingBalance] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);
  const [pinLoading, setPinLoading] = useState(false);

  // Keep selection in sync with backend accounts list
  useEffect(() => {
    if (!accounts.length) { setSelectedId(""); return; }
    if (!selectedId || !accounts.map(String).includes(selectedId)) {
      setSelectedId(String(accounts[0]));
    }
  }, [accounts, selectedId]);

  // Reset balance/flip when selection changes
  useEffect(() => {
    setDetails(null);
    setShowingBalance(false);
  }, [selectedId]);

  const submitPin = async (pin) => {
    setPinLoading(true);
    try {
      const res = await AccountsApi.details({ accountId: Number(selectedId), pin });
      setDetails(res.data);
      setShowingBalance(true);
      setPinOpen(false);
      toast.success("Balance revealed.");
    } catch (e) {
      toast.error(apiError(e, "Could not verify PIN."));
    } finally {
      setPinLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10" data-testid="dashboard-page">
      <PageHeader
        eyebrow="Overview"
        title={`Welcome${holderName ? `, ${holderName}` : ""}`}
        subtitle="Manage your accounts, reveal balances securely, and track activity."
        actions={
          accounts.length > 0 && (
            <div className="flex items-center gap-2">
              <Button variant="outline" asChild className="rounded-full" data-testid="dashboard-create-account-secondary">
                <Link to="/accounts/create"><Plus size={14} aria-hidden="true" /> New account</Link>
              </Button>
              <Button asChild className="rounded-full bg-blue-600 hover:bg-blue-700" data-testid="dashboard-new-transfer-button">
                <Link to="/transactions/new"><ArrowUpRight size={16} aria-hidden="true" /> New transfer</Link>
              </Button>
            </div>
          )
        }
      />

      {accounts.length === 0 ? (
        <NoAccountsState />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Left: Selector + Card */}
          <div className="lg:col-span-2 space-y-5" data-testid="account-panel">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <div>
                <Label htmlFor="account-select" className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
                  Account
                </Label>
                <Select value={selectedId} onValueChange={setSelectedId}>
                  <SelectTrigger id="account-select" className="mt-2 rounded-lg" data-testid="account-selector-trigger">
                    <SelectValue placeholder="Choose an account" />
                  </SelectTrigger>
                  <SelectContent data-testid="account-selector-content">
                    {accounts.map((id) => (
                      <SelectItem key={id} value={String(id)} data-testid={`account-selector-item-${id}`}>
                        Account #{id}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <AccountFlipCard
                accountId={selectedId}
                holderName={details?.accountHolderName || holderName}
                accountType={details?.accountType}
                balance={details?.balance}
                showingBalance={showingBalance}
                onFlipBack={() => setShowingBalance(false)}
              />

              <Button
                onClick={() => (showingBalance ? setShowingBalance(false) : setPinOpen(true))}
                className="w-full rounded-full bg-slate-900 hover:bg-slate-800 h-11"
                data-testid="show-balance-button"
              >
                {showingBalance ? (
                  <><EyeOff size={15} aria-hidden="true" /> Hide balance</>
                ) : (
                  <><Eye size={15} aria-hidden="true" /> Show balance</>
                )}
              </Button>

              <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2">
                <Button variant="ghost" asChild className="justify-start text-slate-700" data-testid="dashboard-manage-account-link">
                  <Link to={`/accounts/${selectedId}`}><Wallet size={14} aria-hidden="true" /> Manage</Link>
                </Button>
                <Button variant="ghost" asChild className="justify-start text-slate-700" data-testid="dashboard-send-money-link">
                  <Link to="/transactions/new"><ArrowUpRight size={14} aria-hidden="true" /> Send money</Link>
                </Button>
              </div>
            </div>
          </div>

          {/* Right: Recent transactions */}
          <div className="lg:col-span-3">
            <RecentTransactions accountId={selectedId} />
          </div>
        </div>
      )}

      <PinDialog
        open={pinOpen}
        onOpenChange={setPinOpen}
        onSubmit={submitPin}
        loading={pinLoading}
        accountId={selectedId}
      />
    </div>
  );
}
