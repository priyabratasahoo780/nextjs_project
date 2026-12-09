'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { issueReturnStore, fetchIssuesFromApi } from '@/store/issue-return-store';
import { fetchBookingsFromApi } from '@/store/booking-store';
import { IssueRecord } from '@/types/issue-return';
import ReturnTable from '@/components/issue-return/return-table';
import ReturnModal from '@/components/issue-return/return-modal';
import ScanReferenceModal from '@/components/issue-return/scan-reference-modal';
import { CheckCircleIcon, AlertTriangleIcon, QrCodeIcon } from '@/components/ui/icons';

export default function ReturnManagementPage() {
  const [issues, setIssues] = useState<IssueRecord[]>(() => issueReturnStore.getAllIssues());
  const [selectedIssue, setSelectedIssue] = useState<IssueRecord | null>(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    fetchIssuesFromApi();
    fetchBookingsFromApi(true);
    const unsub = issueReturnStore.subscribe(() => setIssues(issueReturnStore.getAllIssues()));
    return () => unsub();
  }, []);

  const handleReturnSuccess = (returnId: string) => {
    setSuccessMessage(`Check-in recorded! Return Audit ID: ${returnId}. Usable stock and booking lifecycle updated.`);
    setTimeout(() => setSuccessMessage(null), 5000);
  };

  const activeOutstandingIssues = issues.filter((iss) => iss.outstandingQuantity > 0);
  const activeOutstandingCount = activeOutstandingIssues.length;
  const returnedCount = issues.filter(
    (iss) => iss.outstandingQuantity === 0 || iss.status === 'Returned'
  ).length;
  const partialCount = issues.filter((iss) => iss.status === 'Partially Returned').length;
  const overdueCount = issues.filter((iss) => iss.status === 'Overdue').length;

  const handleResolveReturnScan = (code: string): string | null => {
    const upper = code.toUpperCase();
    const found = issues.find(
      (iss) =>
        iss.id.toUpperCase() === upper ||
        iss.bookingReference.toUpperCase() === upper ||
        iss.bookingId.toUpperCase() === upper
    );
    if (!found) {
      return `No issued loan found matching reference "${code}".`;
    }
    if (found.outstandingQuantity <= 0) {
      return `Loan ${found.id} (${found.bookingReference}) has already been completely returned.`;
    }
    setSelectedIssue(found);
    return null;
  };

  return (
    <div className="space-y-5 pb-10">
      {/* Frosted Header Card */}
      <div className="bg-white/88 backdrop-blur-xl rounded-3xl border border-[#E2DCFD] p-5 sm:p-6 shadow-[0_14px_36px_rgba(99,56,232,0.07)] animate-modal-panel">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#737995]">
              <Link href="/admin/issue-return" className="hover:text-[#6338E8] transition">
                Issue &amp; Return Desk
              </Link>
              <span>/</span>
              <span className="text-[#171B35]">Equipment Return Management</span>
              <span className="ml-1 inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold rounded-full uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Check-in Desk
              </span>
            </div>
            <h1 className="text-2xl sm:text-[28px] font-bold text-[#171B35] tracking-tight leading-tight">
              Equipment Return &amp; Check-in Desk
            </h1>
            <p className="text-xs sm:text-sm text-[#5A607F] max-w-2xl">
              Audit returned equipment condition, record full or partial batch check-ins, and sync usable stock.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 w-full lg:w-auto shrink-0">
            <button
              type="button"
              onClick={() => setScannerOpen(true)}
              className="w-full sm:w-auto justify-center px-4 py-2.5 bg-gradient-to-r from-[#5B32E8] to-[#7C4DFF] hover:from-[#4C24D0] hover:to-[#6338E8] hover:-translate-y-0.5 text-white rounded-xl text-xs font-semibold transition-all inline-flex items-center gap-2 shadow-md shadow-[#6338E8]/25 cursor-pointer"
            >
              <QrCodeIcon size={15} />
              <span>Scan QR / Ref to Return</span>
            </button>

            <Link
              href="/admin/issue-return/issue"
              className="w-full sm:w-auto justify-center px-4 py-2.5 bg-[#171B35] hover:bg-[#0F1225] hover:-translate-y-0.5 text-white rounded-xl text-xs font-semibold transition-all inline-flex items-center gap-1.5 shadow-sm"
            >
              <span>Issue Desk</span>
              <span>&rarr;</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 4 Unified Frosted KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-stagger-1">
        {/* Card 1: Active Loans In Custody */}
        <div className="bg-white/90 backdrop-blur-xl rounded-2xl border border-[#E7E5F8] p-4.5 shadow-[0_8px_24px_rgba(99,56,232,0.04)] hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(99,56,232,0.08)] transition-all">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#F3EEFF] border border-[#DDD6FE] text-[#6338E8] flex items-center justify-center shrink-0">
                <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-bold text-[#171B35]">Active Custody</p>
                <p className="text-[11px] text-[#737995]">Awaiting check-in</p>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-[#F3EEFF] text-[#5B32E8] border border-[#DDD6FE] text-[10px] font-bold whitespace-nowrap">
              {activeOutstandingCount > 0 ? 'Outstanding' : 'Cleared'}
            </span>
          </div>
          <p className="text-2xl font-extrabold tabular-nums text-[#171B35] mt-3">{activeOutstandingCount}</p>
        </div>

        {/* Card 2: Completed Returns */}
        <div className="bg-white/90 backdrop-blur-xl rounded-2xl border border-[#E7E5F8] p-4.5 shadow-[0_8px_24px_rgba(99,56,232,0.04)] hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(99,56,232,0.08)] transition-all">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200/80 text-emerald-600 flex items-center justify-center shrink-0">
                <CheckCircleIcon size={18} />
              </div>
              <div>
                <p className="text-xs font-bold text-[#171B35]">Completed Returns</p>
                <p className="text-[11px] text-[#737995]">Checked in &amp; verified</p>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold whitespace-nowrap">
              Closed
            </span>
          </div>
          <p className="text-2xl font-extrabold tabular-nums text-[#171B35] mt-3">{returnedCount}</p>
        </div>

        {/* Card 3: Partial Returns */}
        <div className="bg-white/90 backdrop-blur-xl rounded-2xl border border-[#E7E5F8] p-4.5 shadow-[0_8px_24px_rgba(99,56,232,0.04)] hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(99,56,232,0.08)] transition-all">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-200/80 text-sky-600 flex items-center justify-center shrink-0">
                <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path d="M21 12a9 9 0 0 1-9 9m9-9a9 9 0 0 0-9-9m9 9H3m9 9a9 9 0 0 1-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-bold text-[#171B35]">Partial Batches</p>
                <p className="text-[11px] text-[#737995]">Remaining units due</p>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200 text-[10px] font-bold whitespace-nowrap">
              In Progress
            </span>
          </div>
          <p className="text-2xl font-extrabold tabular-nums text-[#171B35] mt-3">{partialCount}</p>
        </div>

        {/* Card 4: Overdue Loans */}
        <div className="bg-white/90 backdrop-blur-xl rounded-2xl border border-[#E7E5F8] p-4.5 shadow-[0_8px_24px_rgba(99,56,232,0.04)] hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(99,56,232,0.08)] transition-all">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div
                className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${
                  overdueCount > 0
                    ? 'bg-rose-50 border-rose-200 text-rose-600'
                    : 'bg-slate-50 border-slate-200 text-slate-500'
                }`}
              >
                <AlertTriangleIcon size={18} />
              </div>
              <div>
                <p className="text-xs font-bold text-[#171B35]">Overdue Loans</p>
                <p className="text-[11px] text-[#737995]">Past expected date</p>
              </div>
            </div>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap ${
                overdueCount > 0
                  ? 'bg-rose-50 text-rose-700 border border-rose-200'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              }`}
            >
              {overdueCount > 0 ? 'Follow Up' : 'On Track'}
            </span>
          </div>
          <p className="text-2xl font-extrabold tabular-nums text-[#171B35] mt-3">{overdueCount}</p>
        </div>
      </div>

      {/* Success Notification */}
      {successMessage && (
        <div className="p-4 bg-emerald-50/95 backdrop-blur-md border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-semibold flex flex-wrap items-center justify-between gap-2 animate-modal-panel">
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

      {/* Return Table */}
      <div className="animate-stagger-2">
        <ReturnTable
          issues={issues}
          onOpenReturnModal={(iss) => setSelectedIssue(iss)}
        />
      </div>

      {/* Return Modal */}
      <ReturnModal
        issue={selectedIssue}
        isOpen={Boolean(selectedIssue)}
        onClose={() => setSelectedIssue(null)}
        onSuccess={handleReturnSuccess}
      />

      {/* Scan Reference Modal */}
      <ScanReferenceModal
        isOpen={scannerOpen}
        mode="return"
        onClose={() => setScannerOpen(false)}
        onResolveReference={handleResolveReturnScan}
        quickReferences={activeOutstandingIssues.map((iss) => ({
          ref: iss.bookingReference || iss.id,
          label: `${iss.resourceName} — ${iss.studentName} (${iss.outstandingQuantity} out)`,
        }))}
      />
    </div>
  );
}
