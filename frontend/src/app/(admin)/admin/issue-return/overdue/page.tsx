'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { issueReturnStore } from '@/store/issue-return-store';
import { IssueRecord } from '@/types/issue-return';
import OverdueTable from '@/components/issue-return/overdue-table';
import ReturnModal from '@/components/issue-return/return-modal';
import { AlertTriangleIcon, CheckCircleIcon } from '@/components/ui/icons';

export default function OverdueTrackingPage() {
  const [issues, setIssues] = useState<IssueRecord[]>(() => issueReturnStore.getAllIssues());
  const [selectedIssue, setSelectedIssue] = useState<IssueRecord | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    const unsub = issueReturnStore.subscribe(() => setIssues(issueReturnStore.getAllIssues()));
    return () => unsub();
  }, []);

  const handleReturnSuccess = (returnId: string) => {
    setSuccessMessage(`Overdue equipment successfully received! Return Audit ID: ${returnId}`);
    setTimeout(() => setSuccessMessage(null), 5000);
  };

  const overdueList = issueReturnStore.getOverdueIssues();

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Navigation */}
      <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
        <Link href="/admin/issue-return" className="hover:text-blue-600 transition">
          Issue & Return Desk
        </Link>
        <span>/</span>
        <span className="text-slate-900">Overdue Return Compliance Tracker</span>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Overdue Equipment Recovery Tracker
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Dynamic detection of unreturned hardware past the expected check-in deadline.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 bg-rose-50 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold flex items-center gap-1.5">
            <AlertTriangleIcon size={14} className="text-rose-600" />
            <span>{overdueList.length} Active Overdue Case(s)</span>
          </span>
          <Link
            href="/admin/issue-return/returns"
            className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition"
          >
            All Returns Desk &rarr;
          </Link>
        </div>
      </div>

      {/* Success Notification */}
      {successMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
          <CheckCircleIcon size={16} className="text-emerald-600 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Overdue Table */}
      <OverdueTable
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
