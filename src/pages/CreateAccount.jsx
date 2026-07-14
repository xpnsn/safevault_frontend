import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { PiggyBank, CreditCard, Landmark, Banknote, Lock } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { PageHeader } from "../components/layout/Layout";
import { AccountsApi, apiError } from "../lib/api";

const ACCOUNT_TYPES = [
  { value: "SAVINGS", label: "Savings", icon: PiggyBank, desc: "Grow your money safely." },
  { value: "CHECKING", label: "Checking", icon: Banknote, desc: "Everyday spending account." },
  { value: "CREDIT", label: "Credit", icon: CreditCard, desc: "Flexible credit line." },
  { value: "LOAN", label: "Loan", icon: Landmark, desc: "Borrow with clear terms." },
  { value: "FIXED_DEPOSIT", label: "Fixed Deposit", icon: Lock, desc: "Lock in higher returns." },
];

export default function CreateAccount() {
  const navigate = useNavigate();
  const [accountType, setAccountType] = useState("SAVINGS");
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(pin)) return toast.error("PIN must be exactly 6 digits.");
    if (pin !== confirmPin) return toast.error("PINs do not match.");
    setLoading(true);
    try {
      const res = await AccountsApi.create({ pin, accountType });
      toast.success(res.data?.value || "Account created. It will be active once an admin verifies it.");
      navigate("/dashboard");
    } catch (err) {
      toast.error(apiError(err, "Could not create account."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10" data-testid="create-account-page">
      <PageHeader eyebrow="Accounts" title="Create a new account" subtitle="Pick a type and secure it with a 6-digit PIN." />

      <form onSubmit={onSubmit} className="space-y-8" data-testid="create-account-form">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500 mb-3">Account type</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {ACCOUNT_TYPES.map(({ value, label, icon: Icon, desc }) => (
              <button
                key={value}
                type="button"
                data-testid={`account-type-${value.toLowerCase()}`}
                onClick={() => setAccountType(value)}
                className={`text-left p-5 rounded-lg border transition-colors ${
                  accountType === value
                    ? "border-blue-600 bg-blue-50/60 ring-1 ring-blue-600"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <Icon size={20} className={accountType === value ? "text-blue-600" : "text-slate-500"} aria-hidden="true" />
                <p className="font-heading font-medium text-slate-900 mt-3">{label}</p>
                <p className="text-xs text-slate-500 mt-1">{desc}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-6 grid sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="pin">6-digit PIN</Label>
            <Input
              id="pin"
              data-testid="create-account-pin-input"
              type="password"
              inputMode="numeric"
              maxLength={6}
              placeholder="••••••"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm-pin">Confirm PIN</Label>
            <Input
              id="confirm-pin"
              data-testid="create-account-confirm-pin-input"
              type="password"
              inputMode="numeric"
              maxLength={6}
              placeholder="••••••"
              value={confirmPin}
              onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ""))}
            />
          </div>
        </div>

        <Button type="submit" disabled={loading} className="rounded-full bg-slate-900 hover:bg-slate-800 h-11 px-8" data-testid="create-account-submit-button">
          {loading ? "Creating..." : "Create account"}
        </Button>
      </form>
    </div>
  );
}
