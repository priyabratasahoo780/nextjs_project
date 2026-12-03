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
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    fetchBookingsFromApi();
    fetchIssuesFromApi();
    fetchResourcesFromApi();

    const unsub = bookingStore.subscribe(() => setBookings(bookingStore.getAll()));
    return () => unsub();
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
    <div className="space-y-6">
      {/* Breadcrumb & Navigation */}
      <div className="flex items-center gap-2 text-xs font-semibold text-[#737995]">
        <Link href="/admin/issue-return" className="hover:text-[#6338E8] transition">
          Issue & Return Desk
        </Link>
        <span>/</span>
        <span className="text-[#171B35]">Equipment Dispatch Management</span>
      </div>

      {/* Header Container */}
      <div className="space-y-1.5">
        <span className="inline-block px-2.5 py-1 bg-[#EDE9FE] text-[#6338E8] text-[10px] font-black rounded-full uppercase tracking-wider">
          ISSUE &amp; RETURN OPERATIONS
        </span>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#171B35] tracking-tight">
              Equipment Dispatch &amp; Issue Desk
            </h1>
            <p className="text-xs sm:text-sm text-[#737995] mt-1">
              Verify student clearance, validate hardware components, and dispatch approved reservations.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setScannerOpen(true)}
              className="px-4 py-2 bg-[#6338E8] hover:bg-[#5228D3] text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-sm shadow-[#6338E8]/25 cursor-pointer"
            >
              <QrCodeIcon size={15} />
              <span>Scan QR / Booking Ref</span>
            </button>

            <span className="px-3.5 py-1.5 bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE] rounded-xl text-xs font-bold flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5 text-[#2563EB]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span>{readyCount} Approved Ready for Collection</span>
            </span>

            <Link
              href="/admin/issue-return/returns"
              className="px-4 py-2 bg-[#171B35] hover:bg-[#0F1225] text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
            >
              <span>Go to Returns Desk</span>
              <span>&rarr;</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 4 Top KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Pending Dispatch */}
        <div className="bg-white p-4 rounded-2xl border border-[#E7E8F1] shadow-2xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] flex items-center justify-center text-[#D97706] shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <div>
              <p className="text-xs font-bold text-[#171B35]">Pending Dispatch</p>
              <p className="text-2xl font-black text-[#171B35] mt-0.5">{pendingDispatch}</p>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#D97706] text-[10px] font-bold">
            Action Needed
          </span>
        </div>

        {/* Card 2: Ready for Collection */}
        <div className="bg-white p-4 rounded-2xl border border-[#E7E8F1] shadow-2xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#DCFCE7] flex items-center justify-center text-[#16A34A] shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <div>
              <p className="text-xs font-bold text-[#171B35]">Ready for Collection</p>
              <p className="text-2xl font-black text-[#171B35] mt-0.5">{readyCount}</p>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#16A34A] text-[10px] font-bold">
            Approved
          </span>
        </div>

        {/* Card 3: Dispatched Today */}
        <div className="bg-white p-4 rounded-2xl border border-[#E7E8F1] shadow-2xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] flex items-center justify-center text-[#6338E8] shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <rect x="1" y="3" width="15" height="13" rx="2" />
                <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                <circle cx="5.5" cy="18.5" r="2.5" />
                <circle cx="18.5" cy="18.5" r="2.5" />
              </svg>
            </div>
            <div>
              <p className="text-xs font-bold text-[#171B35]">Dispatched Today</p>
              <p className="text-2xl font-black text-[#171B35] mt-0.5">{dispatchedToday}</p>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-[#EDE9FE] text-[#6338E8] text-[10px] font-bold">
            This Period
          </span>
        </div>

        {/* Card 4: Total Issued */}
        <div className="bg-white p-4 rounded-2xl border border-[#E7E8F1] shadow-2xs flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] flex items-center justify-center text-[#6338E8] shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
                <path d="m3.3 7 8.7 5 8.7-5" />
                <path d="M12 22V12" />
              </svg>
            </div>
            <div>
              <p className="text-xs font-bold text-[#171B35]">Total Issued</p>
              <p className="text-2xl font-black text-[#171B35] mt-0.5">{totalIssued}</p>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#16A34A] text-[10px] font-bold flex items-center gap-0.5">
            <span>+100%</span>
            <span>&nearr;</span>
          </span>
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

      <div className="p-4 bg-[#EFF6FF] border border-[#BFDBFE] rounded-2xl flex items-start gap-3.5">
        <div className="text-[#2563EB] shrink-0 mt-0.5">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
          </svg>
        </div>
        <div className="text-xs">
          <h4 className="font-extrabold text-[#1E3A8A] text-sm">Dispatch Clearance Protocol</h4>
          <p className="text-[#1E40AF] mt-1 leading-relaxed">
            Only supervisor-approved bookings are displayed here. When issuing, verify student photo ID card, check serial numbers, and inspect cables. Once dispatched, a unique issue reference code (<span className="font-mono font-semibold">ISS-YYYY-XXXXX</span>) is minted and transferred to the Return Management queue.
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
