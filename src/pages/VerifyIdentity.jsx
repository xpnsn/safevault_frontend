import { useEffect, useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { CheckCircle2, Smartphone, Mail, RotateCw } from "lucide-react";
import { Button } from "../components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "../components/ui/input-otp";
import { AuthLayout } from "../components/layout/AuthLayout";
import { useAuth } from "../context/AuthContext";
import { AuthApi, apiError } from "../lib/api";

const isAlreadyVerified = (err) =>
  err?.response?.status === 400 && /ALREADY VERIFIED/i.test(err?.response?.data?.message || "");

const StepPill = ({ icon: Icon, label, active, done }) => (
  <div
    data-testid={`verify-step-${label.toLowerCase()}`}
    className={`flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-medium transition-colors ${
      done
        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
        : active
        ? "border-blue-200 bg-blue-50 text-blue-700"
        : "border-slate-200 bg-white text-slate-400"
    }`}
  >
    {done ? <CheckCircle2 size={15} aria-hidden="true" /> : <Icon size={15} aria-hidden="true" />}
    {label} {done && "verified"}
  </div>
);

export default function VerifyIdentity() {
  const { isAuthenticated, verified, logout } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState("phone");
  const [phoneDone, setPhoneDone] = useState(false);
  const [otp, setOtp] = useState("");
  const [busy, setBusy] = useState(false);
  const [sending, setSending] = useState(false);
  const startedRef = useRef(false);

  const finish = () => {
    toast.success("Identity verified. Please sign in to continue.");
    logout();
    navigate("/auth/login", { replace: true });
  };

  const sendCode = async (channel) => {
    setSending(true);
    try {
      await AuthApi.generateOtp(channel);
      toast.success(`Code sent to your ${channel}`);
      return "sent";
    } catch (e) {
      if (isAlreadyVerified(e)) return "already";
      toast.error(apiError(e, `Could not send ${channel} code`));
      return "error";
    } finally {
      setSending(false);
    }
  };

  const goToEmail = async () => {
    setStep("email");
    setOtp("");
    const r = await sendCode("email");
    if (r === "already") await finish();
  };

  useEffect(() => {
    if (!isAuthenticated || verified || startedRef.current) return;
    startedRef.current = true;
    (async () => {
      const r = await sendCode("phone");
      if (r === "already") {
        setPhoneDone(true);
        await goToEmail();
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submitOtp = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await AuthApi.validateOtp(step, otp);
      if (step === "phone") {
        setPhoneDone(true);
        toast.success("Phone verified");
        await goToEmail();
      } else {
        toast.success("Email verified");
        await finish();
      }
    } catch (err) {
      toast.error(apiError(err, "Invalid code. Try again."));
    } finally {
      setBusy(false);
    }
  };

  if (!isAuthenticated) return <Navigate to="/auth/login" replace />;
  if (verified) return <Navigate to="/dashboard" replace />;

  const channelLabel = step === "phone" ? "phone" : "email";

  return (
    <AuthLayout
      title="Verify your identity"
      subtitle="Two quick steps: confirm your phone, then your email."
    >
      <div data-testid="verify-identity-page">
        <div className="flex items-center gap-3 mb-8">
          <StepPill icon={Smartphone} label="Phone" active={step === "phone"} done={phoneDone} />
          <span className="w-6 h-px bg-slate-300" />
          <StepPill icon={Mail} label="Email" active={step === "email"} done={false} />
        </div>

        <form onSubmit={submitOtp} className="bg-white border border-slate-200 rounded-lg p-6 space-y-6" data-testid={`verify-${channelLabel}-form`}>
          <p className="text-sm text-slate-600">
            {step === "phone"
              ? "We've sent a 6-digit code to your phone number."
              : "Phone confirmed. Now enter the 6-digit code sent to your email."}
          </p>
          <div className="flex justify-center">
            <InputOTP maxLength={6} value={otp} onChange={setOtp} data-testid={`verify-otp-input-${channelLabel}`}>
              <InputOTPGroup>
                {[0, 1, 2, 3, 4, 5].map((i) => <InputOTPSlot key={i} index={i} />)}
              </InputOTPGroup>
            </InputOTP>
          </div>
          <Button
            type="submit"
            disabled={otp.length < 4 || busy}
            className="w-full bg-slate-900 hover:bg-slate-800 rounded-full h-11"
            data-testid={`verify-otp-submit-${channelLabel}`}
          >
            {busy ? "Verifying..." : `Verify ${channelLabel}`}
          </Button>
          <button
            type="button"
            onClick={() => sendCode(step)}
            disabled={sending}
            className="w-full text-sm text-blue-600 font-medium hover:underline inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
            data-testid={`resend-code-${channelLabel}-button`}
          >
            <RotateCw size={13} aria-hidden="true" /> {sending ? "Sending..." : "Resend code"}
          </button>
        </form>
      </div>
    </AuthLayout>
  );
}
