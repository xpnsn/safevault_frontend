import { ArrowRight } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { TransactionStatusBadge } from "./TransactionStatusBadge";
import { formatMoney, formatDateTime } from "../lib/format";

export const TransactionTable = ({ transactions, emptyMessage = "No transactions found." }) => (
  <div className="bg-white border border-slate-200 rounded-lg overflow-hidden" data-testid="transaction-table">
    <Table>
      <TableHeader>
        <TableRow className="bg-slate-50 hover:bg-slate-50">
          <TableHead className="text-xs font-bold uppercase tracking-wider text-slate-500">ID</TableHead>
          <TableHead className="text-xs font-bold uppercase tracking-wider text-slate-500">Route</TableHead>
          <TableHead className="text-xs font-bold uppercase tracking-wider text-slate-500">Type</TableHead>
          <TableHead className="text-xs font-bold uppercase tracking-wider text-slate-500 text-right">Amount</TableHead>
          <TableHead className="text-xs font-bold uppercase tracking-wider text-slate-500">Date</TableHead>
          <TableHead className="text-xs font-bold uppercase tracking-wider text-slate-500">Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {transactions.length === 0 ? (
          <TableRow>
            <TableCell colSpan={6} className="text-center py-12 text-sm text-slate-500" data-testid="transactions-empty-state">
              {emptyMessage}
            </TableCell>
          </TableRow>
        ) : (
          transactions.map((tx) => (
            <TableRow key={tx.id} data-testid={`transaction-row-${tx.id}`} className="hover:bg-slate-50 transition-colors">
              <TableCell className="font-mono text-sm text-slate-600">#{tx.transactionId}</TableCell>
              <TableCell>
                <span className="inline-flex items-center gap-1.5 text-sm text-slate-700 tabular-nums">
                  {tx.fromAccountId} <ArrowRight size={12} className="text-slate-400" aria-hidden="true" /> {tx.toAccountId}
                </span>
              </TableCell>
              <TableCell className="text-sm text-slate-600">{tx.transactionType || "—"}</TableCell>
              <TableCell className="text-right text-sm font-semibold text-slate-900 tabular-nums">{formatMoney(tx.amount)}</TableCell>
              <TableCell className="text-sm text-slate-500">{formatDateTime(tx.timeStamp)}</TableCell>
              <TableCell><TransactionStatusBadge status={tx.status} /></TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  </div>
);
