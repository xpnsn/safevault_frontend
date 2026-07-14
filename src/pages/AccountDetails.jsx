import { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { KeyRound, Trash2, User, Hash, Wallet } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Badge } from "../components/ui/badge";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "../components/ui/alert-dialog";
import { PageHeader } from "../components/layout/Layout";
import { AccountsApi, apiError } from "../lib/api";
import { formatMoney } from "../lib/format";

const Stat = ({ icon: Icon, label, value, testId }) => (
  <div className="bg-white border border-slate-200 rounded-lg p-6">
    <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500 flex items-center gap-1.5">
      <Icon size={12} aria-hidden="true" /> {label}
    </p>
    <p className="font-heading text-2xl font-semibold tracking-tight text-slate-900 mt-2 tabular-nums" data-testid={testId}>{value}</p>
  </div>
);

export default function AccountDetails() {
  const { accountId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [account, setAccount] = useState(location.state?.account || null);
  const [pin, setPin] = useState(location.state?.pin || "");
  const [unlockPin, setUnlockPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [delForm, setDelForm] = useState({ pin: "", password: "" });
  const [deleting, setDeleting] = useState(false);

  const unlock = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(unlockPin)) return toast.error("PIN must be exactly 6 digits.");
    setLoading(true);
    try {
      const res = await AccountsApi.details({ accountId: Number(accountId), pin: unlockPin });
      setAccount(res.data);
      setPin(unlockPin);
    } catch (err) {
      toast.error(apiError(err, "Could not unlock account."));
    } finally {
      setLoading(false);
    }
  };

  const deleteAccount = async () => {
    setDeleting(true);
    try {
      await AccountsApi.remove({ accountId: Number(accountId), pin: delForm.pin, password: delForm.password });
      toast.success("Account deleted.");
      navigate("/dashboard");
    } catch (err) {
      toast.error(apiError(err, "Could not delete account."));
    } finally {
      setDeleting(false);
    }
  };

  if (!account) {
    return (
      <div className="max-w-md mx-auto px-4 py-16" data-testid="account-unlock-page">
        <PageHeader eyebrow="Accounts" title={`Account #${accountId}`} subtitle="Enter your 6-digit PIN to view details." />
        <form onSubmit={unlock} className="bg-white border border-slate-200 rounded-lg p-6 space-y-4" data-testid="account-unlock-form">
          <div className="space-y-2">
            <Label htmlFor="unlock-pin" className="flex items-center gap-1.5"><KeyRound size={12} aria-hidden="true" /> PIN</Label>
            <Input
              id="unlock-pin"
              data-testid="account-unlock-pin-input"
              type="password"
              inputMode="numeric"
              maxLength={6}
              placeholder="••••••"
              value={unlockPin}
              onChange={(e) => setUnlockPin(e.target.value.replace(/\D/g, ""))}
            />
          </div>
          <Button type="submit" disabled={loading || unlockPin.length !== 6} className="w-full bg-slate-900 hover:bg-slate-800" data-testid="account-unlock-submit-button">
            {loading ? "Unlocking..." : "Unlock account"}
          </Button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10" data-testid="account-details-page">
      <PageHeader
        eyebrow="Accounts"
        title={`Account #${account.accountId}`}
        subtitle={<span>Held by {account.accountHolderName} · <Badge variant="secondary" data-testid="account-type-badge">{account.accountType}</Badge></span>}
        actions={
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" className="rounded-full text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700" data-testid="delete-account-trigger-button">
                <Trash2 size={14} aria-hidden="true" /> Delete account
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent data-testid="delete-account-dialog">
              <AlertDialogHeader>
                <AlertDialogTitle className="font-heading tracking-tight">Delete account #{account.accountId}?</AlertDialogTitle>
                <AlertDialogDescription>
                  This is permanent. Confirm with your account PIN and login password.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="del-pin">6-digit PIN</Label>
                  <Input id="del-pin" data-testid="delete-account-pin-input" type="password" inputMode="numeric" maxLength={6}
                    value={delForm.pin} onChange={(e) => setDelForm({ ...delForm, pin: e.target.value.replace(/\D/g, "") })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="del-password">Password</Label>
                  <Input id="del-password" data-testid="delete-account-password-input" type="password"
                    value={delForm.password} onChange={(e) => setDelForm({ ...delForm, password: e.target.value })} />
                </div>
              </div>
              <AlertDialogFooter>
                <AlertDialogCancel data-testid="delete-account-cancel-button">Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={deleteAccount}
                  disabled={deleting || delForm.pin.length !== 6 || !delForm.password}
                  className="bg-red-600 hover:bg-red-700"
                  data-testid="delete-account-confirm-button"
                >
                  {deleting ? "Deleting..." : "Delete permanently"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Stat icon={Wallet} label="Balance" value={formatMoney(account.balance)} testId="account-balance-value" />
        <Stat icon={User} label="Holder" value={account.accountHolderName} testId="account-holder-value" />
        <Stat icon={Hash} label="User ID" value={account.userId} testId="account-userid-value" />
      </div>

      <div className="mt-8 bg-white border border-slate-200 rounded-lg p-6">
        <p className="text-sm text-slate-500">
          Looking for activity on this account? Head to{" "}
          <button onClick={() => navigate("/transactions")} className="text-blue-600 font-medium hover:underline" data-testid="account-to-transactions-link">
            Transactions
          </button>{" "}
          to filter and track transfers live.
        </p>
      </div>
    </div>
  );
}
