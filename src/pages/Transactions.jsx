import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { ArrowUpRight, Search, X } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { PageHeader } from "../components/layout/Layout";
import { TransactionTable } from "../components/TransactionTable";
import { useTransactionSocket } from "../context/WebSocketContext";
import { TransactionsApi, apiError } from "../lib/api";
import { toServerDate } from "../lib/format";

const PAGE_SIZE = 10;

export default function Transactions() {
  const { connected, subscribeToTransaction } = useTransactionSocket();
  const [rows, setRows] = useState([]);
  const [pageMeta, setPageMeta] = useState({ number: 0, totalPages: 0, totalElements: 0 });
  const [page, setPage] = useState(0);
  const [filters, setFilters] = useState({ id: "", type: "", startDate: "", endDate: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const subsRef = useRef([]);

  const applyPush = useCallback((payload) => {
    setRows((prev) =>
      prev.map((tx) => (tx.id === payload.transactionId ? { ...tx, transactionStatus: payload.status } : tx))
    );
    if (payload.message) toast.info(payload.message);
  }, []);

  const fetchPage = useCallback(async (pageNum, f) => {
    setLoading(true);
    setError("");
    try {
      let res;
      if (f.startDate || f.endDate) {
        res = await TransactionsApi.filter({
          id: f.id || "",
          startDate: toServerDate(f.startDate),
          endDate: toServerDate(f.endDate),
        });
      } else {
        const params = { page: pageNum, size: PAGE_SIZE };
        if (f.id) params.id = f.id;
        if (f.type) params.type = f.type;
        res = await TransactionsApi.list(params);
      }
      const data = res.data || {};
      console.log(data);
      setRows(data.content || []);
      setPageMeta({ number: data.number ?? pageNum, totalPages: data.totalPages ?? 0, totalElements: data.totalElements ?? 0 });
    } catch (err) {
      setError(apiError(err, "Could not load transactions."));
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPage(page, filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  useEffect(() => {
    subsRef.current.forEach((unsub) => unsub());
    subsRef.current = [];
    if (!connected) return;
    rows
      .filter((tx) => tx.transactionStatus === "PROCESSING")
      .forEach((tx) => subsRef.current.push(subscribeToTransaction(tx.id, applyPush)));
    return () => {
      subsRef.current.forEach((unsub) => unsub());
      subsRef.current = [];
    };
  }, [rows, connected, subscribeToTransaction, applyPush]);

  const onFilter = (e) => {
    e.preventDefault();
    setPage(0);
    fetchPage(0, filters);
  };

  const clearFilters = () => {
    const empty = { id: "", type: "", startDate: "", endDate: "" };
    setFilters(empty);
    setPage(0);
    fetchPage(0, empty);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10" data-testid="transactions-page">
      <PageHeader
        eyebrow="Activity"
        title="Transactions"
        subtitle="Live status updates land here without a refresh."
        actions={
          <Button asChild className="rounded-full bg-blue-600 hover:bg-blue-700" data-testid="transactions-new-transfer-button">
            <Link to="/transactions/new"><ArrowUpRight size={16} aria-hidden="true" /> New transfer</Link>
          </Button>
        }
      />

      <form onSubmit={onFilter} className="bg-white border border-slate-200 rounded-lg p-6 mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end" data-testid="transaction-filter-form">
        <div className="space-y-2">
          <Label htmlFor="filter-id">Transaction ID</Label>
          <Input id="filter-id" data-testid="filter-id-input" placeholder="e.g. 42" value={filters.id}
            onChange={(e) => setFilters({ ...filters, id: e.target.value })} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="filter-type">Type</Label>
          <Input id="filter-type" data-testid="filter-type-input" placeholder="e.g. TRANSFER" value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value })} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="filter-start">From date</Label>
          <Input id="filter-start" data-testid="filter-start-date-input" type="datetime-local" value={filters.startDate}
            onChange={(e) => setFilters({ ...filters, startDate: e.target.value })} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="filter-end">To date</Label>
          <Input id="filter-end" data-testid="filter-end-date-input" type="datetime-local" value={filters.endDate}
            onChange={(e) => setFilters({ ...filters, endDate: e.target.value })} />
        </div>
        <div className="flex gap-2">
          <Button type="submit" className="flex-1 bg-slate-900 hover:bg-slate-800" data-testid="filter-apply-button">
            <Search size={14} aria-hidden="true" /> Filter
          </Button>
          <Button type="button" variant="outline" onClick={clearFilters} data-testid="filter-clear-button" aria-label="Clear filters">
            <X size={14} aria-hidden="true" />
          </Button>
        </div>
      </form>

      {error ? (
        <div className="bg-white border border-slate-200 rounded-lg p-10 text-center" data-testid="transactions-error">
          <p className="text-sm text-slate-500">{error}</p>
        </div>
      ) : loading ? (
        <div className="bg-white border border-slate-200 rounded-lg p-10 text-center" data-testid="transactions-loading">
          <p className="text-sm text-slate-500">Loading transactions...</p>
        </div>
      ) : (
        <TransactionTable transactions={rows} />
      )}

      <div className="flex items-center justify-between mt-6">
        <p className="text-sm text-slate-500 tabular-nums" data-testid="pagination-summary">
          Page {pageMeta.number + 1} of {Math.max(pageMeta.totalPages, 1)} · {pageMeta.totalElements} total
        </p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={page <= 0} onClick={() => setPage((p) => p - 1)} data-testid="pagination-prev-button">
            Previous
          </Button>
          <Button variant="outline" size="sm" disabled={pageMeta.totalPages === 0 || page >= pageMeta.totalPages - 1}
            onClick={() => setPage((p) => p + 1)} data-testid="pagination-next-button">
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
