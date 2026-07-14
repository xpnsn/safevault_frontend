import { useState } from "react";
import { toast } from "sonner";
import { ShieldPlus, ShieldMinus } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { PageHeader } from "../components/layout/Layout";
import { AuthApi, apiError } from "../lib/api";

export default function AdminSecurity() {
  const [username, setUsername] = useState("");
  const [action, setAction] = useState(null);

  const run = async (type) => {
    if (!/^[a-z0-9_]{4,12}$/.test(username)) {
      toast.error("Enter a valid username (4-12 chars, lowercase/digits/underscore).");
      return;
    }
    setAction(type);
    try {
      if (type === "add") {
        await AuthApi.addAdmin(username);
        toast.success(`${username} is now an admin`);
      } else {
        await AuthApi.removeAdmin(username);
        toast.success(`Admin role removed from ${username}`);
      }
      setUsername("");
    } catch (err) {
      toast.error(apiError(err, "Operation failed."));
    } finally {
      setAction(null);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10" data-testid="admin-security-page">
      <PageHeader eyebrow="Admin" title="Security roles" subtitle="Grant or revoke admin privileges by username." />

      <Card className="border-slate-200 shadow-none rounded-lg">
        <CardHeader>
          <CardTitle className="font-heading text-lg font-medium tracking-tight">Manage admins</CardTitle>
          <CardDescription>The user must already have a SafeVault profile.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="admin-username">Username</Label>
            <Input
              id="admin-username"
              data-testid="admin-username-input"
              placeholder="jane_doe"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Button onClick={() => run("add")} disabled={!!action} className="flex-1 bg-slate-900 hover:bg-slate-800" data-testid="add-admin-button">
              <ShieldPlus size={15} aria-hidden="true" /> {action === "add" ? "Granting..." : "Grant admin"}
            </Button>
            <Button onClick={() => run("remove")} disabled={!!action} variant="outline"
              className="flex-1 text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700" data-testid="remove-admin-button">
              <ShieldMinus size={15} aria-hidden="true" /> {action === "remove" ? "Revoking..." : "Revoke admin"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
