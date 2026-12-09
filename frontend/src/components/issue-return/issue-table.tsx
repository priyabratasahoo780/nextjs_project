'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Booking } from '@/types/booking';
import { ResourceCategory } from '@/types/resource';
import { RESOURCE_CATEGORIES } from '@/lib/constants';

interface IssueTableProps {
  bookings: Booking[];
  onOpenIssueModal: (booking: Booking) => void;
}

export default function IssueTable({ bookings, onOpenIssueModal }: IssueTableProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ResourceCategory | 'All'>('All');
  const [selectedDate, setSelectedDate] = useState('');
  const [viewingBooking, setViewingBooking] = useState<Booking | null>(null);

  // Eligible approved bookings that have not yet been dispatched
  const eligibleBookings = bookings.filter((b) => b.status === 'Approved' && !b.issuedAt);

  const filtered = eligibleBookings.filter((b) => {
    const matchesSearch =
      b.bookingReference.toLowerCase().includes(search.toLowerCase()) ||
      b.userName.toLowerCase().includes(search.toLowerCase()) ||
      b.resourceName.toLowerCase().includes(search.toLowerCase());

    const matchesCat = selectedCategory === 'All' || b.category === selectedCategory;
    const matchesDate = !selectedDate || b.date === selectedDate;

    return matchesSearch && matchesCat && matchesDate;
  });

  // Format date helper: "20 Nov, 2026"
  const formatSlotDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  // Format creation date: "19/11/2026"
  const formatCreatedDate = (dateStr?: string) => {
    try {
      const d = dateStr ? new Date(dateStr) : new Date();
      if (isNaN(d.getTime())) return '19/11/2026';
      const day = String(d.getDate()).padStart(2, '0');
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const year = d.getFullYear();
      return `${day}/${month}/${year}`;
    } catch {
      return '19/11/2026';
    }
  };

  return (
    <div className="space-y-4">
      {/* Search & Filters Bar */}
      <div className="bg-white p-3.5 rounded-2xl border border-[#E7E8F1] shadow-2xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-96">
          <svg
            className="w-4 h-4 text-[#737995] absolute left-3.5 top-1/2 -translate-y-1/2"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Search by reference, student, or equipment..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[#F8FAFC] border border-[#E7E8F1] rounded-xl text-xs font-semibold text-[#171B35] placeholder-[#737995] focus:bg-white focus:border-[#6338E8] focus:outline-hidden transition"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Category Dropdown */}
          <div className="relative">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as ResourceCategory | 'All')}
              className="appearance-none pl-3.5 pr-8 py-2 bg-white border border-[#E7E8F1] rounded-xl text-xs font-bold text-[#171B35] focus:outline-hidden cursor-pointer hover:bg-slate-50 transition"
            >
              <option value="All">All Categories</option>
              {RESOURCE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <svg
              className="w-3.5 h-3.5 text-[#737995] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>

          {/* Date Picker Input (single clean native picker) */}
          <div>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3.5 py-2 bg-white border border-[#E7E8F1] rounded-xl text-xs font-semibold text-[#171B35] focus:outline-hidden focus:border-[#6338E8] cursor-pointer hover:bg-slate-50 transition"
            />
          </div>

          {(search || selectedCategory !== 'All' || selectedDate) && (
            <button
              onClick={() => {
                setSearch('');
                setSelectedCategory('All');
                setSelectedDate('');
              }}
              className="px-3 py-2 text-xs font-bold text-[#737995] hover:text-[#171B35] transition cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Structured Line-by-Line Dispatch Table */}
      <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-[#E2DCFD] shadow-[0_10px_30px_rgba(99,56,232,0.06)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-gradient-to-r from-[#F7F5FF] via-[#FAF9FF] to-[#F4F0FF] border-b border-[#E2DCFD] divide-x divide-[#ECE9FA] text-[#5A607F] font-bold uppercase tracking-wider text-[10px]">
                <th className="py-3 px-3 whitespace-nowrap">Booking Ref</th>
                <th className="py-3 px-3 whitespace-nowrap">Student / Recipient</th>
                <th className="py-3 px-3 whitespace-nowrap">Equipment</th>
                <th className="py-3 px-2.5 text-center whitespace-nowrap">Qty</th>
                <th className="py-3 px-3 whitespace-nowrap">Reservation Slot</th>
                <th className="py-3 px-3 whitespace-nowrap">Status</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE9FA]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#737995]">
                    <div className="flex flex-col items-center justify-center">
                      <svg className="w-10 h-10 text-[#C4B5FD] mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                      </svg>
                      <p className="font-bold text-[#171B35] text-sm">No approved bookings ready for issue</p>
                      <p className="text-xs text-[#737995] mt-0.5">
                        Either all approved bookings are already dispatched or no requests matched filters.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((b, rowIdx) => {
                  const initialLetter = b.userName ? b.userName.trim().charAt(0).toUpperCase() : 'U';
                  const thumbnail =
                    b.resourceImageUrl ||
                    (b.resourceName.toLowerCase().includes('macbook')
                      ? 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80'
                      : 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80');

                  return (
                    <tr
                      key={b.id}
                      className={`divide-x divide-[#ECE9FA] transition-colors ${
                        rowIdx % 2 === 1 ? 'bg-[#FCFBFF]' : 'bg-white'
                      } hover:bg-[#F5F3FF]`}
                    >
                      {/* Booking Ref */}
                      <td className="py-3 px-3 whitespace-nowrap align-middle">
                        <Link
                          href={`/admin/bookings/${b.id}`}
                          className="font-mono font-bold text-[11px] text-[#4F46E5] hover:underline block"
                        >
                          {b.bookingReference}
                        </Link>
                        <span className="text-[10px] text-[#737995] block mt-0.5 font-medium tabular-nums">
                          {formatCreatedDate(b.createdAt)}
                        </span>
                      </td>

                      {/* Student / Recipient */}
                      <td className="py-3 px-3 whitespace-nowrap align-middle">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-[#EDE9FE] text-[#6338E8] font-bold text-[11px] flex items-center justify-center shrink-0">
                            {initialLetter}
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-[#171B35] text-xs leading-tight truncate max-w-[140px]">
                              {b.userName}
                            </div>
                            <div className="text-[10px] text-[#737995] truncate max-w-[140px] mt-0.5">
                              {b.userEmail}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Equipment / Resource */}
                      <td className="py-3 px-3 whitespace-nowrap align-middle">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-xl bg-[#F5F6FC] border border-[#E7E8F1] flex items-center justify-center shrink-0 overflow-hidden">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={thumbnail}
                              alt={b.resourceName}
                              className="w-9 h-9 object-cover block"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-[#171B35] text-xs leading-tight truncate max-w-[140px]">
                              {b.resourceName}
                            </div>
                            <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded-md bg-[#EDE9FE] text-[#6338E8] font-medium text-[10px] truncate max-w-[140px]">
                              {b.category}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Approved Qty */}
                      <td className="py-3 px-2.5 text-center whitespace-nowrap align-middle">
                        <span className="px-2 py-0.5 rounded-lg bg-[#EDE9FE] text-[#6338E8] font-semibold text-[11px] inline-block tabular-nums">
                          {b.quantity} {b.quantity === 1 ? 'Unit' : 'Units'}
                        </span>
                      </td>

                      {/* Reservation Slot */}
                      <td className="py-3 px-3 whitespace-nowrap align-middle">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#171B35] tabular-nums">
                          <svg className="w-3.5 h-3.5 text-[#6338E8] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                            <line x1="16" y1="2" x2="16" y2="6" />
                            <line x1="8" y1="2" x2="8" y2="6" />
                            <line x1="3" y1="10" x2="21" y2="10" />
                          </svg>
                          <span>{formatSlotDate(b.date)}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] text-[#737995] mt-0.5 font-medium tabular-nums">
                          <svg className="w-3.5 h-3.5 text-[#8B93B0] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="10" />
                            <polyline points="12 6 12 12 16 14" />
                          </svg>
                          <span>{b.startTime} &ndash; {b.endTime}</span>
                        </div>
                      </td>

                      {/* Issue Status */}
                      <td className="py-3 px-3 whitespace-nowrap align-middle">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-semibold">
                          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                          <span>Ready</span>
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-3 text-right whitespace-nowrap align-middle">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewingBooking(b)}
                            className="px-2.5 py-1.5 border border-[#E7E8F1] bg-white hover:bg-[#F5F6FC] text-[11px] font-semibold text-[#171B35] hover:text-[#6338E8] rounded-lg transition cursor-pointer"
                          >
                            View
                          </button>

                          <button
                            type="button"
                            onClick={() => onOpenIssueModal(b)}
                            className="px-3 py-1.5 bg-gradient-to-r from-[#5B32E8] to-[#7C4DFF] hover:from-[#4C24D0] hover:to-[#6338E8] text-white font-semibold text-[11px] rounded-lg shadow-2xs transition inline-flex items-center gap-1 cursor-pointer"
                          >
                            <span>Issue</span>
                            <span>&rarr;</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Bottom Pagination Bar */}
        <div className="p-4 border-t border-[#E7E8F1] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#737995]">
          <span>
            Showing 1 &ndash; {filtered.length} of {filtered.length} dispatch request{filtered.length === 1 ? '' : 's'}
          </span>

          <div className="flex items-center gap-2">
            <button
              className="w-8 h-8 rounded-lg border border-[#E7E8F1] flex items-center justify-center text-[#737995] hover:bg-slate-50 transition font-bold disabled:opacity-40"
              disabled
            >
              &lt;
            </button>
            <button className="w-8 h-8 rounded-lg bg-[#6338E8] text-white font-bold text-xs flex items-center justify-center shadow-xs">
              1
            </button>
            <button
              className="w-8 h-8 rounded-lg border border-[#E7E8F1] flex items-center justify-center text-[#737995] hover:bg-slate-50 transition font-bold disabled:opacity-40"
              disabled
            >
              &gt;
            </button>

            <div className="relative ml-2">
              <select className="px-3 py-1.5 rounded-xl border border-[#E7E8F1] bg-white text-xs font-bold text-[#171B35] appearance-none pr-7 cursor-pointer hover:bg-slate-50 transition">
                <option value="10">10 per page</option>
                <option value="25">25 per page</option>
                <option value="50">50 per page</option>
              </select>
              <svg
                className="w-3.5 h-3.5 text-[#737995] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* View File Modal */}
      {viewingBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1226]/55 backdrop-blur-sm p-4 overflow-y-auto animate-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setViewingBooking(null);
          }}
        >
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-[0_24px_70px_rgba(23,26,53,0.28)] border border-[#DDD6FE]/80 overflow-hidden animate-modal-panel">
            <div className="bg-gradient-to-r from-[#171A35] via-[#2B2058] to-[#5B32E8] text-white p-5 flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 text-[#E9D5FF] text-xs font-bold uppercase tracking-wider">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span>Student Reservation Clearance Dossier</span>
                </div>
                <h2 className="text-lg font-black mt-1 text-white">{viewingBooking.bookingReference}</h2>
                <p className="text-xs text-indigo-100/80 mt-0.5">
                  Assigned Recipient: <span className="font-bold text-white">{viewingBooking.userName}</span> ({viewingBooking.userEmail})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewingBooking(null)}
                className="text-indigo-200 hover:text-white hover:bg-white/10 rounded-xl p-1.5 transition-all duration-200 hover:rotate-90 cursor-pointer"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="bg-[#F8FAFC] border border-[#E7E8F1] rounded-xl p-4 space-y-2.5">
                <div className="flex justify-between">
                  <span className="text-[#737995] font-semibold">Equipment Requested:</span>
                  <span className="font-extrabold text-[#171B35]">{viewingBooking.resourceName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#737995] font-semibold">Allocated Quantity:</span>
                  <span className="font-extrabold text-[#171B35]">{viewingBooking.quantity} Unit(s)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#737995] font-semibold">Reservation Window:</span>
                  <span className="font-bold text-[#171B35]">{formatSlotDate(viewingBooking.date)} ({viewingBooking.startTime} - {viewingBooking.endTime})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#737995] font-semibold">Purpose:</span>
                  <span className="font-medium text-[#171B35]">{viewingBooking.purpose || 'Academic project checkout'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#737995] font-semibold">Department:</span>
                  <span className="font-medium text-[#171B35]">{viewingBooking.department || 'General Academic'}</span>
                </div>
              </div>

              {/* Physical Clearance Checklist */}
              <div className="border border-[#DDD6FE] bg-[#FAF8FF] rounded-xl p-3.5 space-y-2 text-[#171B35]">
                <h4 className="font-bold text-xs flex items-center gap-1.5 text-[#5B32E8]">
                  <svg className="w-4 h-4 text-[#6338E8]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span>Pre-Handover Verification Steps</span>
                </h4>
                <ul className="list-disc list-inside space-y-1 text-[11px] text-[#5A607F]">
                  <li>Verify student physical ID card matches <strong className="text-[#171B35]">{viewingBooking.userName}</strong>.</li>
                  <li>Inspect equipment condition and verify all included accessories.</li>
                  <li>Scan asset tag or confirm reference before completing dispatch.</li>
                </ul>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setViewingBooking(null)}
                  className="px-4 py-2 border border-[#E7E8F1] rounded-xl font-bold text-[#737995] hover:bg-slate-50 transition cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const b = viewingBooking;
                    setViewingBooking(null);
                    onOpenIssueModal(b);
                  }}
                  className="px-4 py-2 bg-gradient-to-r from-[#5B32E8] to-[#7C4DFF] hover:from-[#4C24D0] hover:to-[#6338E8] text-white rounded-xl font-semibold transition flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                  </svg>
                  <span>Proceed to Dispatch</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
