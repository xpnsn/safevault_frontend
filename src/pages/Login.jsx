import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { AuthLayout } from "../components/layout/AuthLayout";
import { useAuth } from "../context/AuthContext";
import { apiError } from "../lib/api";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!/^[a-z0-9_]{4,12}$/.test(form.username)) {
      setError("Username must be 4-12 chars: lowercase letters, digits, underscore.");
      return;
    }
    if (form.password.length < 8 || form.password.length > 16) {
      setError("Password must be 8-16 characters.");
      return;
    }
    setLoading(true);
    try {
      const { verified } = await login(form);
      if (verified) {
        toast.success("Welcome back");
        navigate("/dashboard");
      } else {
        toast.info("Please verify your phone and email to continue.");
        navigate("/auth/verify");
      }
    } catch (err) {
      setError(apiError(err, "Login failed. Check your credentials."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Sign in" subtitle="Access your accounts and live transactions.">
      <form onSubmit={onSubmit} className="space-y-5" data-testid="login-form">
        <div className="space-y-2">
          <Label htmlFor="username">Username</Label>
          <Input
            id="username"
            data-testid="login-username-input"
            placeholder="jane_doe"
            autoComplete="username"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            data-testid="login-password-input"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </div>
        {error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2" data-testid="login-error-message">
            {error}
          </p>
        )}
        <Button type="submit" disabled={loading} className="w-full bg-slate-900 hover:bg-slate-800 rounded-full h-11" data-testid="login-submit-button">
          {loading ? "Signing in..." : "Sign in"}
        </Button>
        <p className="text-sm text-slate-500 text-center">
          New to SafeVault?{" "}
          <Link to="/auth/register" className="text-blue-600 font-medium hover:underline" data-testid="login-register-link">
            Create a profile
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
