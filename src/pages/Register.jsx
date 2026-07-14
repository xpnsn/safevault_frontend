import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { AuthLayout } from "../components/layout/AuthLayout";
import { useAuth } from "../context/AuthContext";
import { apiError } from "../lib/api";

const fields = [
  { name: "username", label: "Username", placeholder: "jane_doe" },
  { name: "firstName", label: "First name", placeholder: "Jane" },
  { name: "lastName", label: "Last name", placeholder: "Doe" },
  { name: "email", label: "Email", placeholder: "jane@example.com", type: "email" },
  { name: "phoneNumber", label: "Phone number", placeholder: "9876543210" },
  { name: "password", label: "Password", placeholder: "••••••••", type: "password" },
];

const validate = (f) => {
  if (!/^[a-z0-9_]{4,12}$/.test(f.username)) return "Username: 4-12 chars, lowercase letters, digits, underscore only.";
  if (!f.firstName.trim() || !f.lastName.trim()) return "First and last name are required.";
  if (!/^\S+@\S+\.\S+$/.test(f.email)) return "Enter a valid email address.";
  if (!/^\d{10}$/.test(f.phoneNumber)) return "Phone number must be exactly 10 digits.";
  if (f.password.length < 8 || f.password.length > 16) return "Password must be 8-16 characters.";
  if (!/[A-Z]/.test(f.password) || !/[a-z]/.test(f.password) || !/\d/.test(f.password) || !/[^A-Za-z0-9]/.test(f.password))
    return "Password needs uppercase, lowercase, digit and special character.";
  return "";
};

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(Object.fromEntries(fields.map((f) => [f.name, ""])));
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    const v = validate(form);
    setError(v);
    if (v) return;
    setLoading(true);
    try {
      await register(form);
      toast.success("Profile created. Let's verify your phone and email.");
      navigate("/auth/verify");
    } catch (err) {
      setError(apiError(err, "Registration failed."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Open your vault" subtitle="A few details and you're in.">
      <form onSubmit={onSubmit} className="space-y-4" data-testid="register-form">
        <div className="grid sm:grid-cols-2 gap-4">
          {fields.map((f) => (
            <div key={f.name} className={`space-y-2 ${["username", "email", "password"].includes(f.name) ? "sm:col-span-2" : ""}`}>
              <Label htmlFor={f.name}>{f.label}</Label>
              <Input
                id={f.name}
                data-testid={`register-${f.name}-input`}
                type={f.type || "text"}
                placeholder={f.placeholder}
                value={form[f.name]}
                onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
              />
            </div>
          ))}
        </div>
        {error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2" data-testid="register-error-message">
            {error}
          </p>
        )}
        <Button type="submit" disabled={loading} className="w-full bg-slate-900 hover:bg-slate-800 rounded-full h-11" data-testid="register-submit-button">
          {loading ? "Creating profile..." : "Create profile"}
        </Button>
        <p className="text-sm text-slate-500 text-center">
          Already have a profile?{" "}
          <Link to="/auth/login" className="text-blue-600 font-medium hover:underline" data-testid="register-login-link">
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
