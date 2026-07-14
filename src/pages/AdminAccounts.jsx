import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { BadgeCheck, Eye, RefreshCw } from "lucide-react";
import { Button } from "../components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { PageHeader } from "../components/layout/Layout";
import { AccountsApi, apiError } from "../lib/api";
import { formatMoney } from "../lib/format";

export default function AdminAccounts() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [detail, setDetail] = useState(null);
  const [verifyingId, setVerifyingId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await AccountsApi.unverified();
      setAccounts(Array.isArray(res.data) ? res.data : res.data?.content || []);
    } catch (err) {
      setError(apiError(err, "Could not load unverified accounts."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const viewDetails = async (id) => {
    try {
      const res = await AccountsApi.adminGet(id);
      setDetail(res.data);
    } catch (err) {
      toast.error(apiError(err, "Could not fetch account."));
    }
  };

  const verify = async (id) => {
    setVerifyingId(id);
    try {
      await AccountsApi.verify(id);
      toast.success(`Account #${id} verified`);
      setAccounts((prev) => prev.filter((a) => a.accountId !== id));
    } catch (err) {
      toast.error(apiError(err, "Verification failed."));
    } finally {
      setVerifyingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10" data-testid="admin-accounts-page">
      <PageHeader
        eyebrow="Admin"
        title="Unverified accounts"
        subtitle="Review and verify newly opened accounts."
        actions={
          <Button variant="outline" onClick={load} className="rounded-full" data-testid="admin-refresh-button">
            <RefreshCw size={14} aria-hidden="true" /> Refresh
          </Button>
        }
      />

      {error ? (
        <div className="bg-white border border-slate-200 rounded-lg p-10 text-center" data-testid="admin-accounts-error">
          <p className="text-sm text-slate-500">{error}</p>
        </div>
      ) : loading ? (
        <div className="bg-white border border-slate-200 rounded-lg p-10 text-center" data-testid="admin-accounts-loading">
          <p className="text-sm text-slate-500">Loading accounts...</p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden" data-testid="unverified-accounts-table">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50 hover:bg-slate-50">
                <TableHead className="text-xs font-bold uppercase tracking-wider text-slate-500">Account ID</TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-slate-500">Type</TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-slate-500">Holder</TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-slate-500">User ID</TableHead>
                <TableHead className="text-xs font-bold uppercase tracking-wider text-slate-500 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {accounts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-12 text-sm text-slate-500" data-testid="admin-accounts-empty-state">
                    No accounts waiting for verification. All clear.
                  </TableCell>
                </TableRow>
              ) : (
                accounts.map((a) => (
                  <TableRow key={a.accountId} data-testid={`unverified-account-row-${a.accountId}`}>
                    <TableCell className="font-mono text-sm">#{a.accountId}</TableCell>
                    <TableCell className="text-sm">{a.accountType}</TableCell>
                    <TableCell className="text-sm">{a.accountHolderName}</TableCell>
                    <TableCell className="text-sm tabular-nums">{a.userId}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" size="sm" onClick={() => viewDetails(a.accountId)} data-testid={`view-account-button-${a.accountId}`}>
                          <Eye size={14} aria-hidden="true" /> View
                        </Button>
                        <Button size="sm" onClick={() => verify(a.accountId)} disabled={verifyingId === a.accountId}
                          className="bg-emerald-600 hover:bg-emerald-700" data-testid={`verify-account-button-${a.accountId}`}>
                          <BadgeCheck size={14} aria-hidden="true" /> {verifyingId === a.accountId ? "Verifying..." : "Verify"}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={!!detail} onOpenChange={(o) => !o && setDetail(null)}>
        <DialogContent data-testid="admin-account-detail-dialog">
          <DialogHeader>
            <DialogTitle className="font-heading tracking-tight">Account #{detail?.accountId}</DialogTitle>
          </DialogHeader>
          {detail && (
            <dl className="space-y-3 text-sm">
              {[
                ["Type", detail.accountType],
                ["Holder", detail.accountHolderName],
                ["User ID", detail.userId],
                ["Balance", formatMoney(detail.balance)],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between border-b border-slate-100 pb-2">
                  <dt className="text-slate-500">{k}</dt>
                  <dd className="font-medium text-slate-900">{v}</dd>
                </div>
              ))}
            </dl>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
