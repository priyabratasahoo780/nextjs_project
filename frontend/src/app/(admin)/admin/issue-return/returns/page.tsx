'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { issueReturnStore } from '@/store/issue-return-store';
import { IssueRecord } from '@/types/issue-return';
import ReturnTable from '@/components/issue-return/return-table';
import ReturnModal from '@/components/issue-return/return-modal';
import { RotateCcwIcon, CheckCircleIcon, AlertTriangleIcon } from '@/components/ui/icons';

export default function ReturnManagementPage() {
  const [issues, setIssues] = useState<IssueRecord[]>(() => issueReturnStore.getAllIssues());
  const [selectedIssue, setSelectedIssue] = useState<IssueRecord | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    const unsub = issueReturnStore.subscribe(() => setIssues(issueReturnStore.getAllIssues()));
    return () => unsub();
  }, []);

  const handleReturnSuccess = (returnId: string) => {
    setSuccessMessage(`Check-in recorded! Return Audit ID: ${returnId}. Usable stock and booking lifecycle updated.`);
    setTimeout(() => setSuccessMessage(null), 5000);
  };

  const activeOutstandingCount = issues.filter((iss) => iss.outstandingQuantity > 0).length;
  const overdueCount = issues.filter((iss) => iss.status === 'Overdue').length;

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Navigation */}
      <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
        <Link href="/admin/issue-return" className="hover:text-blue-600 transition">
          Issue & Return Desk
        </Link>
        <span>/</span>
        <span className="text-slate-900">Equipment Return Management</span>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Equipment Return & Check-in Desk
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Audit returned equipment condition, record full or partial batch check-ins, and synchronize warehouse stock.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-bold">
            {activeOutstandingCount} Active Loan(s) In Custody
          </span>
          {overdueCount > 0 && (
            <Link
              href="/admin/issue-return/overdue"
              className="px-3 py-1.5 bg-rose-50 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold hover:bg-rose-100 transition flex items-center gap-1.5"
            >
              <AlertTriangleIcon size={13} className="text-rose-600" />
              <span>{overdueCount} Overdue</span>
            </Link>
          )}
        </div>
      </div>

      {/* Success Notification */}
      {successMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-semibold flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircleIcon size={16} className="text-emerald-600 shrink-0" />
            <span>{successMessage}</span>
          </div>
          <Link
            href="/admin/inventory"
            className="text-xs font-bold text-emerald-700 underline hover:text-emerald-900"
          >
            Inspect Updated Inventory &rarr;
          </Link>
        </div>
      )}

      {/* Inspection Rules Banner */}
      <div className="p-4 bg-emerald-50/60 border border-emerald-200/80 rounded-2xl flex items-start gap-3 text-xs text-emerald-900">
        <RotateCcwIcon size={18} className="text-emerald-600 shrink-0 mt-0.5" />
        <div>
          <h4 className="font-bold">Condition & Inventory Synchronization Policy</h4>
          <p className="text-emerald-700 mt-0.5">
            <strong>Partial Returns:</strong> Students may return equipment in batches; outstanding quantities update automatically.
            <br />
            <strong>Usable Inventory:</strong> Items returned in <em>Excellent</em> or <em>Good</em> condition immediately replenish usable available stock. Damaged or missing units are quarantined and excluded from circulation until repaired or replaced.
          </p>
        </div>
      </div>

      {/* Return Table */}
      <ReturnTable
        issues={issues}
        onOpenReturnModal={(iss) => setSelectedIssue(iss)}
      />

      {/* Return Modal */}
      <ReturnModal
        issue={selectedIssue}
        isOpen={Boolean(selectedIssue)}
        onClose={() => setSelectedIssue(null)}
        onSuccess={handleReturnSuccess}
      />
    </div>
  );
}
