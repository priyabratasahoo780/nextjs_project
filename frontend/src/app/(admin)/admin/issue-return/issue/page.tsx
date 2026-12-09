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
  const eligibleCount = eligibleBookings.length;
  const pendingDispatch = eligibleCount;
  const readyCount = eligibleCount;

  const issues = issueReturnStore.getAllIssues();
  const todayStr = new Date().toISOString().split('T')[0];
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
    <div className="space-y-6 pb-10">
      {/* Frosted Header Card (readable over backdrop wave) */}
      <div className="bg-white/85 backdrop-blur-xl rounded-2xl border border-[#E2DCFD] p-5 sm:p-6 shadow-[0_10px_30px_rgba(99,56,232,0.06)] space-y-3">
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-xs font-semibold text-[#737995]">
          <Link href="/admin/issue-return" className="hover:text-[#6338E8] transition">
            Issue &amp; Return Desk
          </Link>
          <span>/</span>
          <span className="text-[#171B35]">Equipment Dispatch Management</span>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-block px-2.5 py-0.5 bg-[#EDE9FE] text-[#6338E8] text-[10px] font-bold rounded-full uppercase tracking-wider">
              Issue &amp; Return Operations
            </span>
            <h1 className="text-2xl sm:text-[28px] font-bold text-[#171B35] tracking-tight leading-tight">
              Equipment Dispatch &amp; Issue Desk
            </h1>
            <p className="text-xs sm:text-sm text-[#5A607F]">
              Verify student clearance, inspect hardware items, and dispatch approved reservations.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-start lg:self-end">
            <button
              type="button"
              onClick={() => setScannerOpen(true)}
              className="px-4 py-2.5 bg-gradient-to-r from-[#5B32E8] to-[#7C4DFF] hover:from-[#4C24D0] hover:to-[#6338E8] text-white rounded-xl text-xs font-semibold transition inline-flex items-center gap-2 shadow-sm shadow-[#6338E8]/25 cursor-pointer"
            >
              <QrCodeIcon size={15} />
              <span>Scan QR / Booking Ref</span>
            </button>

            <span className="px-3.5 py-2.5 bg-[#F5F3FF] text-[#5B32E8] border border-[#DDD6FE] rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 tabular-nums">
              <svg className="w-3.5 h-3.5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span>{readyCount} Ready for Collection</span>
            </span>

            <Link
              href="/admin/issue-return/returns"
              className="px-4 py-2.5 bg-[#171B35] hover:bg-[#0F1225] text-white rounded-xl text-xs font-semibold transition inline-flex items-center gap-1.5 shadow-xs"
            >
              <span>Returns Desk</span>
              <span>&rarr;</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 4 Crisp Gradient-Tinted KPI Cards (zero wrapped pills) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Pending Dispatch */}
        <div className="p-5 rounded-2xl border border-[#FBEAD0] bg-gradient-to-br from-[#FFF9EB] via-white to-white shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FBBF24] to-[#D97706] text-white flex items-center justify-center shrink-0 shadow-sm shadow-amber-500/20">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#B45309] text-[10px] font-semibold whitespace-nowrap">
              {pendingDispatch > 0 ? 'Action Needed' : 'Cleared'}
            </span>
          </div>
          <div className="mt-3.5">
            <p className="text-xs font-semibold text-[#171B35]">Pending Dispatch</p>
            <p className="text-2xl font-bold tabular-nums text-[#171B35] mt-0.5">{pendingDispatch}</p>
          </div>
        </div>

        {/* Card 2: Ready for Collection */}
        <div className="p-5 rounded-2xl border border-[#D1FADF] bg-gradient-to-br from-[#ECFDF5] via-white to-white shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#34D399] to-[#059669] text-white flex items-center justify-center shrink-0 shadow-sm shadow-emerald-500/20">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D] text-[10px] font-semibold whitespace-nowrap">
              Approved
            </span>
          </div>
          <div className="mt-3.5">
            <p className="text-xs font-semibold text-[#171B35]">Ready for Collection</p>
            <p className="text-2xl font-bold tabular-nums text-[#171B35] mt-0.5">{readyCount}</p>
          </div>
        </div>

        {/* Card 3: Dispatched Today */}
        <div className="p-5 rounded-2xl border border-[#E7E5F8] bg-gradient-to-br from-[#F4F0FF] via-white to-white shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#5B32E8] text-white flex items-center justify-center shrink-0 shadow-sm shadow-[#6338E8]/20">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <rect x="1" y="3" width="15" height="13" rx="2" />
                <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                <circle cx="5.5" cy="18.5" r="2.5" />
                <circle cx="18.5" cy="18.5" r="2.5" />
              </svg>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-[#EDE9FE] text-[#6338E8] text-[10px] font-semibold whitespace-nowrap">
              Today
            </span>
          </div>
          <div className="mt-3.5">
            <p className="text-xs font-semibold text-[#171B35]">Dispatched Today</p>
            <p className="text-2xl font-bold tabular-nums text-[#171B35] mt-0.5">{dispatchedToday}</p>
          </div>
        </div>

        {/* Card 4: Total Issued */}
        <div className="p-5 rounded-2xl border border-[#DBEAFE] bg-gradient-to-br from-[#EFF6FF] via-white to-white shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#60A5FA] to-[#2563EB] text-white flex items-center justify-center shrink-0 shadow-sm shadow-blue-500/20">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
                <path d="m3.3 7 8.7 5 8.7-5" />
                <path d="M12 22V12" />
              </svg>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-[#DBEAFE] text-[#1D4ED8] text-[10px] font-semibold inline-flex items-center gap-1 whitespace-nowrap">
              <span>Live Ledger</span>
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                <line x1="7" y1="17" x2="17" y2="7" />
                <polyline points="7 7 17 7 17 17" />
              </svg>
            </span>
          </div>
          <div className="mt-3.5">
            <p className="text-xs font-semibold text-[#171B35]">Total Issued</p>
            <p className="text-2xl font-bold tabular-nums text-[#171B35] mt-0.5">{totalIssued}</p>
          </div>
        </div>
      </div>

      {/* Success Notification Banner */}
      {successMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-semibold flex items-center justify-between animate-in fade-in">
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

      {/* Clean Dispatch Clearance Protocol Card */}
      <div className="p-4 bg-white/85 backdrop-blur-md border border-[#E2DCFD] rounded-2xl flex items-start gap-3.5 shadow-2xs">
        <div className="w-8 h-8 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0 mt-0.5">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
          </svg>
        </div>
        <div className="text-xs">
          <h2 className="font-bold text-[#171B35] text-sm">Dispatch Clearance Protocol</h2>
          <p className="text-[#5A607F] mt-0.5 leading-relaxed">
            Only supervisor-approved bookings appear below. Verify student ID, check hardware condition and included accessories, then issue to mint a tracking code (<span className="font-mono font-semibold text-[#6338E8]">ISS-YYYY-XXXXX</span>) and move the loan to the Returns queue.
          </p>
        </div>
      </div>

      {/* Issue Table */}
      <IssueTable
        bookings={bookings}
        onOpenIssueModal={(b) => setSelectedBooking(b)}
      />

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
