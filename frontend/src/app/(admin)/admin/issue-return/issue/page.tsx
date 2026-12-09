'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { bookingStore, fetchBookingsFromApi } from '@/store/booking-store';
import { issueReturnStore, fetchIssuesFromApi } from '@/store/issue-return-store';
import { resourceStore, fetchResourcesFromApi } from '@/store/resource-store';
import { Booking } from '@/types/booking';
import IssueTable from '@/components/issue-return/issue-table';
import IssueModal from '@/components/issue-return/issue-modal';
import ScanReferenceModal from '@/components/issue-return/scan-reference-modal';
import { QrCodeIcon } from '@/components/ui/icons';

export default function IssueManagementPage() {
  const [bookings, setBookings] = useState<Booking[]>(() => bookingStore.getAll());
  const [, setIssueTick] = useState(0);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    fetchBookingsFromApi(true);
    fetchIssuesFromApi();
    fetchResourcesFromApi();

    const unsub = bookingStore.subscribe(() => setBookings(bookingStore.getAll()));
    const unsubI = issueReturnStore.subscribe(() => setIssueTick((t) => t + 1));
    return () => {
      unsub();
      unsubI();
    };
  }, []);

  const handleIssueSuccess = (issueRef: string) => {
    setSuccessMessage(`Equipment successfully checked out! New Issue Reference: ${issueRef}`);
    setTimeout(() => setSuccessMessage(null), 5000);
  };

  const eligibleBookings = bookings.filter((b) => b.status === 'Approved' && !b.issuedAt);
  const readyCount = eligibleBookings.length;

  const issues = issueReturnStore.getAllIssues();
  const todayStr = new Date().toISOString().split('T')[0];
  const activeInCustody = issues.filter((i) => i.outstandingQuantity > 0).length;
  const dispatchedToday = issues.filter((i) => i.issueDate === todayStr).length;
  const totalIssued = issues.length;

  const handleResolveScanCode = (code: string): string | null => {
    const found = bookings.find(
      (b) =>
        b.bookingReference.toUpperCase() === code.toUpperCase() ||
        b.id.toUpperCase() === code.toUpperCase()
    );
    if (!found) {
      return `No booking found with reference "${code}".`;
    }
    if (found.issuedAt) {
      return `Booking ${found.bookingReference} was already dispatched on ${found.issuedAt.split('T')[0]}.`;
    }
    if (found.status !== 'Approved') {
      return `Booking ${found.bookingReference} is currently "${found.status}". Only Approved bookings can be issued.`;
    }
    setSelectedBooking(found);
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
              <span className="text-[#171B35]">Equipment Dispatch</span>
              <span className="ml-1 inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[#EDE9FE] text-[#6338E8] text-[10px] font-bold rounded-full uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-[#6338E8] animate-pulse" />
                Live Operations
              </span>
            </div>
            <h1 className="text-2xl sm:text-[28px] font-bold text-[#171B35] tracking-tight leading-tight">
              Equipment Dispatch &amp; Issue Desk
            </h1>
            <p className="text-xs sm:text-sm text-[#5A607F] max-w-2xl">
              Verify student clearance, inspect hardware items, and dispatch approved reservations.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 w-full lg:w-auto shrink-0">
            <button
              type="button"
              onClick={() => setScannerOpen(true)}
              className="w-full sm:w-auto justify-center px-4 py-2.5 bg-gradient-to-r from-[#5B32E8] to-[#7C4DFF] hover:from-[#4C24D0] hover:to-[#6338E8] hover:-translate-y-0.5 text-white rounded-xl text-xs font-semibold transition-all inline-flex items-center gap-2 shadow-md shadow-[#6338E8]/25 cursor-pointer"
            >
              <QrCodeIcon size={15} />
              <span>Scan QR / Booking Ref</span>
            </button>

            <Link
              href="/admin/issue-return/returns"
              className="w-full sm:w-auto justify-center px-4 py-2.5 bg-[#171B35] hover:bg-[#0F1225] hover:-translate-y-0.5 text-white rounded-xl text-xs font-semibold transition-all inline-flex items-center gap-1.5 shadow-sm"
            >
              <span>Returns Desk</span>
              <span>&rarr;</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 4 Unified Frosted KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-stagger-1">
        {/* Card 1: Ready for Dispatch */}
        <div className="bg-white/90 backdrop-blur-xl rounded-2xl border border-[#E7E5F8] p-4.5 shadow-[0_8px_24px_rgba(99,56,232,0.04)] hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(99,56,232,0.08)] transition-all">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200/70 text-amber-600 flex items-center justify-center shrink-0">
                <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-bold text-[#171B35]">Ready to Dispatch</p>
                <p className="text-[11px] text-[#737995]">Approved queue</p>
              </div>
            </div>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap ${
                readyCount > 0
                  ? 'bg-amber-50 text-amber-700 border border-amber-200'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              }`}
            >
              {readyCount > 0 ? 'Action Needed' : 'All Clear'}
            </span>
          </div>
          <p className="text-2xl font-extrabold tabular-nums text-[#171B35] mt-3">{readyCount}</p>
        </div>

        {/* Card 2: Active In Custody */}
        <div className="bg-white/90 backdrop-blur-xl rounded-2xl border border-[#E7E5F8] p-4.5 shadow-[0_8px_24px_rgba(99,56,232,0.04)] hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(99,56,232,0.08)] transition-all">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#F3EEFF] border border-[#DDD6FE] text-[#6338E8] flex items-center justify-center shrink-0">
                <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-bold text-[#171B35]">In Custody</p>
                <p className="text-[11px] text-[#737995]">Active student loans</p>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-[#F3EEFF] text-[#5B32E8] border border-[#DDD6FE] text-[10px] font-bold whitespace-nowrap">
              Checked Out
            </span>
          </div>
          <p className="text-2xl font-extrabold tabular-nums text-[#171B35] mt-3">{activeInCustody}</p>
        </div>

        {/* Card 3: Dispatched Today */}
        <div className="bg-white/90 backdrop-blur-xl rounded-2xl border border-[#E7E5F8] p-4.5 shadow-[0_8px_24px_rgba(99,56,232,0.04)] hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(99,56,232,0.08)] transition-all">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200/80 text-emerald-600 flex items-center justify-center shrink-0">
                <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <rect x="1" y="3" width="15" height="13" rx="2" />
                  <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                  <circle cx="5.5" cy="18.5" r="2.5" />
                  <circle cx="18.5" cy="18.5" r="2.5" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-bold text-[#171B35]">Dispatched Today</p>
                <p className="text-[11px] text-[#737995]">Issued this shift</p>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold whitespace-nowrap">
              Today
            </span>
          </div>
          <p className="text-2xl font-extrabold tabular-nums text-[#171B35] mt-3">{dispatchedToday}</p>
        </div>

        {/* Card 4: Total Issued */}
        <div className="bg-white/90 backdrop-blur-xl rounded-2xl border border-[#E7E5F8] p-4.5 shadow-[0_8px_24px_rgba(99,56,232,0.04)] hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(99,56,232,0.08)] transition-all">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-200/80 text-sky-600 flex items-center justify-center shrink-0">
                <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
                  <path d="m3.3 7 8.7 5 8.7-5" />
                  <path d="M12 22V12" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-bold text-[#171B35]">Total Issued</p>
                <p className="text-[11px] text-[#737995]">Cumulative ledger</p>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200 text-[10px] font-bold inline-flex items-center gap-1 whitespace-nowrap">
              <span>Live</span>
              <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <line x1="7" y1="17" x2="17" y2="7" />
                <polyline points="7 7 17 7 17 17" />
              </svg>
            </span>
          </div>
          <p className="text-2xl font-extrabold tabular-nums text-[#171B35] mt-3">{totalIssued}</p>
        </div>
      </div>

      {/* Success Notification Banner */}
      {successMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-semibold flex items-center justify-between animate-modal-panel">
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
            <span>{successMessage}</span>
          </div>
          <Link
            href="/admin/issue-return/returns"
            className="text-xs font-bold text-emerald-700 underline hover:text-emerald-900"
          >
            View in Returns Desk
          </Link>
        </div>
      )}

      {/* Compact Clearance Protocol Strip */}
      <div className="px-4 py-3 bg-white/80 backdrop-blur-md border border-[#E2DCFD] rounded-2xl flex items-center gap-3 shadow-2xs text-xs animate-stagger-2">
        <div className="w-7 h-7 rounded-lg bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
          </svg>
        </div>
        <p className="text-[#5A607F] leading-snug">
          <span className="font-bold text-[#171B35]">Clearance Protocol:</span> Only supervisor-approved bookings appear in the dispatch queue. Verify student ID &amp; hardware before issuing to mint a tracking code (<span className="font-mono font-semibold text-[#6338E8]">ISS-YYYY-XXXXX</span>).
        </p>
      </div>

      {/* Issue Table */}
      <div className="animate-stagger-3">
        <IssueTable
          bookings={bookings}
          issues={issues}
          onOpenIssueModal={(b) => setSelectedBooking(b)}
        />
      </div>

      {/* Issue Modal */}
      <IssueModal
        booking={selectedBooking}
        isOpen={Boolean(selectedBooking)}
        onClose={() => setSelectedBooking(null)}
        onSuccess={handleIssueSuccess}
      />

      {/* Scan Reference Modal */}
      <ScanReferenceModal
        isOpen={scannerOpen}
        mode="issue"
        onClose={() => setScannerOpen(false)}
        onResolveReference={handleResolveScanCode}
        quickReferences={eligibleBookings.map((b) => ({
          ref: b.bookingReference,
          label: `${b.resourceName} — ${b.userName}`,
        }))}
      />
    </div>
  );
}
