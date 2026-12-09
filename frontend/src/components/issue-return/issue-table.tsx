'use client';

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { Booking } from '@/types/booking';
import { IssueRecord } from '@/types/issue-return';
import { ResourceCategory } from '@/types/resource';
import { RESOURCE_CATEGORIES } from '@/lib/constants';
import IssueStatusBadge from './issue-status-badge';

interface IssueTableProps {
  bookings: Booking[];
  issues?: IssueRecord[];
  onOpenIssueModal: (booking: Booking) => void;
}

export default function IssueTable({ bookings, issues = [], onOpenIssueModal }: IssueTableProps) {
  const [activeTab, setActiveTab] = useState<'ready' | 'dispatched'>('ready');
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

  const filteredIssues = issues.filter((iss) => {
    const matchesSearch =
      iss.id.toLowerCase().includes(search.toLowerCase()) ||
      iss.bookingReference.toLowerCase().includes(search.toLowerCase()) ||
      iss.studentName.toLowerCase().includes(search.toLowerCase()) ||
      iss.resourceName.toLowerCase().includes(search.toLowerCase());

    const matchesCat = selectedCategory === 'All' || iss.category === selectedCategory;
    const matchesDate = !selectedDate || iss.issueDate === selectedDate || iss.expectedReturnDate === selectedDate;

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

  const activeRowCount = activeTab === 'ready' ? filtered.length : filteredIssues.length;

  return (
    <div className="bg-white/92 backdrop-blur-xl rounded-3xl border border-[#E2DCFD] shadow-[0_14px_38px_rgba(99,56,232,0.07)] overflow-hidden">
      {/* Unified Queue Tabs + Search & Filters Toolbar */}
      <div className="p-4 border-b border-[#ECE9FA] bg-gradient-to-r from-[#FAF8FF] via-white to-[#F7F5FF] space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Segmented Queue Switcher */}
          <div className="inline-flex p-1 rounded-xl bg-[#F1EEFC] border border-[#E2DCFD] self-start">
            <button
              type="button"
              onClick={() => setActiveTab('ready')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'ready'
                  ? 'bg-white text-[#5B32E8] shadow-xs'
                  : 'text-[#5A607F] hover:text-[#171B35]'
              }`}
            >
              <span>Ready to Dispatch</span>
              <span
                className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold tabular-nums ${
                  activeTab === 'ready' ? 'bg-[#EDE9FE] text-[#5B32E8]' : 'bg-white/70 text-[#5A607F]'
                }`}
              >
                {eligibleBookings.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('dispatched')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'dispatched'
                  ? 'bg-white text-[#5B32E8] shadow-xs'
                  : 'text-[#5A607F] hover:text-[#171B35]'
              }`}
            >
              <span>Dispatched Loans</span>
              <span
                className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold tabular-nums ${
                  activeTab === 'dispatched' ? 'bg-[#EDE9FE] text-[#5B32E8]' : 'bg-white/70 text-[#5A607F]'
                }`}
              >
                {issues.length}
              </span>
            </button>
          </div>

          {/* Search & Filters */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 lg:max-w-2xl">
            <div className="relative flex-1">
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
                className="w-full pl-10 pr-4 py-2 bg-white border border-[#E2DCFD] rounded-xl text-xs font-semibold text-[#171B35] placeholder-[#737995] focus:border-[#6338E8] focus:ring-2 focus:ring-[#6338E8]/15 focus:outline-hidden transition"
              />
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="relative">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value as ResourceCategory | 'All')}
                  className="appearance-none pl-3.5 pr-8 py-2 bg-white border border-[#E2DCFD] rounded-xl text-xs font-bold text-[#171B35] focus:border-[#6338E8] focus:outline-hidden cursor-pointer hover:bg-[#FAF8FF] transition"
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

              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-3 py-2 bg-white border border-[#E2DCFD] rounded-xl text-xs font-semibold text-[#171B35] focus:outline-hidden focus:border-[#6338E8] cursor-pointer hover:bg-[#FAF8FF] transition"
              />

              {(search || selectedCategory !== 'All' || selectedDate) && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setSelectedCategory('All');
                    setSelectedDate('');
                  }}
                  className="px-3 py-2 text-xs font-bold text-[#6338E8] hover:bg-[#EDE9FE]/60 rounded-xl transition cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Card List (Phones < 768px) */}
      <div className="md:hidden divide-y divide-[#ECE9FA]">
        {activeTab === 'ready' ? (
          filtered.length === 0 ? (
            <div className="py-10 px-4 text-center text-[#737995]">
              <p className="font-extrabold text-[#171B35] text-sm">Dispatch queue is all caught up</p>
              <p className="text-xs text-[#737995] mt-1">
                All supervisor-approved bookings have been dispatched.
              </p>
              {issues.length > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveTab('dispatched')}
                  className="mt-3 px-4 py-2 rounded-xl bg-gradient-to-r from-[#5B32E8] to-[#7C4DFF] text-white text-xs font-bold shadow-sm cursor-pointer"
                >
                  View Dispatched Loans ({issues.length}) &rarr;
                </button>
              )}
            </div>
          ) : (
            filtered.map((b) => {
              const initialLetter = b.userName ? b.userName.trim().charAt(0).toUpperCase() : 'U';
              return (
                <div key={b.id} className="p-4 space-y-3 bg-white">
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      href={`/admin/bookings/${b.id}`}
                      className="font-mono font-bold text-xs text-[#4F46E5] hover:underline"
                    >
                      {b.bookingReference}
                    </Link>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold">
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                      Ready
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-[#EDE9FE] text-[#6338E8] font-bold text-xs flex items-center justify-center shrink-0">
                        {initialLetter}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#171B35] truncate">{b.userName}</p>
                        <p className="text-[11px] text-[#5B32E8] font-semibold truncate">
                          {b.resourceName} &bull; {b.quantity} {b.quantity === 1 ? 'Unit' : 'Units'}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[#5A607F] bg-[#FAF9FF] px-3 py-2 rounded-xl border border-[#ECE9FA]">
                    <span className="font-semibold text-[#171B35]">{formatSlotDate(b.date)}</span>
                    <span>{b.startTime} &ndash; {b.endTime}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setViewingBooking(b)}
                      className="py-2 border border-[#E7E8F1] bg-white text-xs font-bold text-[#171B35] rounded-xl cursor-pointer"
                    >
                      View
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenIssueModal(b)}
                      className="py-2 bg-gradient-to-r from-[#5B32E8] to-[#7C4DFF] text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
                    >
                      Issue &rarr;
                    </button>
                  </div>
                </div>
              );
            })
          )
        ) : filteredIssues.length === 0 ? (
          <div className="py-10 px-4 text-center text-[#737995]">
            <p className="font-bold text-[#171B35] text-sm">No dispatched loans found</p>
          </div>
        ) : (
          filteredIssues.map((iss) => (
            <div key={iss.id} className="p-4 space-y-3 bg-white">
              <div className="flex items-center justify-between gap-2">
                <Link
                  href={`/admin/issue-return/${iss.id}`}
                  className="font-mono font-bold text-xs text-[#5B32E8] hover:underline"
                >
                  {iss.id}
                </Link>
                <IssueStatusBadge status={iss.status} />
              </div>
              <div>
                <p className="text-xs font-bold text-[#171B35]">{iss.studentName}</p>
                <p className="text-[11px] text-[#5B32E8] font-semibold">
                  {iss.resourceName} &bull; {iss.issuedQuantity} {iss.issuedQuantity === 1 ? 'Unit' : 'Units'}
                </p>
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#5A607F] bg-[#FAF9FF] px-3 py-2 rounded-xl border border-[#ECE9FA]">
                <span>Iss: {formatSlotDate(iss.issueDate)}</span>
                <span>Due: {formatSlotDate(iss.expectedReturnDate)}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href={`/admin/issue-return/${iss.id}`}
                  className="py-2 text-center border border-[#E7E8F1] bg-white text-xs font-bold text-[#171B35] rounded-xl"
                >
                  Dossier
                </Link>
                <Link
                  href="/admin/issue-return/returns"
                  className="py-2 text-center bg-[#171B35] text-white text-xs font-bold rounded-xl"
                >
                  Returns &rarr;
                </Link>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Structured Line-by-Line Dispatch Table (Tablet & Desktop) */}
      <div className="hidden md:block">
        <div className="overflow-x-auto">
          {activeTab === 'ready' ? (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#FAF9FF] border-b border-[#E2DCFD] divide-x divide-[#ECE9FA] text-[#5A607F] font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-3.5 whitespace-nowrap">Booking Ref</th>
                  <th className="py-3 px-3.5 whitespace-nowrap">Student / Recipient</th>
                  <th className="py-3 px-3.5 whitespace-nowrap">Equipment</th>
                  <th className="py-3 px-2.5 text-center whitespace-nowrap">Qty</th>
                  <th className="py-3 px-3.5 whitespace-nowrap">Reservation Slot</th>
                  <th className="py-3 px-3.5 whitespace-nowrap">Status</th>
                  <th className="py-3 px-3.5 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECE9FA]">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 px-4 text-center text-[#737995]">
                      <div className="flex flex-col items-center justify-center max-w-md mx-auto">
                        <div className="w-12 h-12 rounded-2xl bg-[#F3EEFF] border border-[#DDD6FE] text-[#6338E8] flex items-center justify-center mb-3">
                          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                        <p className="font-extrabold text-[#171B35] text-sm">
                          Dispatch queue is all caught up
                        </p>
                        <p className="text-xs text-[#737995] mt-1 leading-relaxed">
                          All supervisor-approved bookings have been dispatched, or no pending items match your filters.
                        </p>
                        {issues.length > 0 && (
                          <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
                            <button
                              type="button"
                              onClick={() => setActiveTab('dispatched')}
                              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#5B32E8] to-[#7C4DFF] text-white text-xs font-bold shadow-sm shadow-[#6338E8]/20 hover:-translate-y-0.5 transition cursor-pointer"
                            >
                              View Dispatched Loans ({issues.length}) &rarr;
                            </button>
                            <Link
                              href="/admin/issue-return/returns"
                              className="px-4 py-2 rounded-xl bg-white border border-[#E2DCFD] text-[#171B35] text-xs font-bold hover:bg-[#FAF8FF] transition"
                            >
                              Go to Returns Desk
                            </Link>
                          </div>
                        )}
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
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#FAF9FF] border-b border-[#E2DCFD] divide-x divide-[#ECE9FA] text-[#5A607F] font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-3.5 whitespace-nowrap">Issue Ref</th>
                  <th className="py-3 px-3.5 whitespace-nowrap">Student / Recipient</th>
                  <th className="py-3 px-3.5 whitespace-nowrap">Equipment</th>
                  <th className="py-3 px-2.5 text-center whitespace-nowrap">Qty</th>
                  <th className="py-3 px-3.5 whitespace-nowrap">Dispatch &amp; Due</th>
                  <th className="py-3 px-3.5 whitespace-nowrap">Loan Status</th>
                  <th className="py-3 px-3.5 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECE9FA]">
                {filteredIssues.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 px-4 text-center text-[#737995]">
                      <p className="font-bold text-[#171B35] text-sm">No dispatched loans found</p>
                      <p className="text-xs text-[#737995] mt-0.5">
                        Issued equipment records will appear here after dispatch.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredIssues.map((iss, rowIdx) => {
                    const initialLetter = iss.studentName ? iss.studentName.trim().charAt(0).toUpperCase() : 'S';
                    return (
                      <tr
                        key={iss.id}
                        className={`divide-x divide-[#ECE9FA] transition-colors ${
                          rowIdx % 2 === 1 ? 'bg-[#FCFBFF]' : 'bg-white'
                        } hover:bg-[#F5F3FF]`}
                      >
                        <td className="py-3 px-3.5 whitespace-nowrap align-middle">
                          <Link
                            href={`/admin/issue-return/${iss.id}`}
                            className="font-mono font-bold text-[11px] text-[#5B32E8] hover:underline block"
                          >
                            {iss.id}
                          </Link>
                          <span className="text-[10px] text-[#737995] font-mono block mt-0.5">
                            {iss.bookingReference}
                          </span>
                        </td>
                        <td className="py-3 px-3.5 whitespace-nowrap align-middle">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-full bg-[#EDE9FE] text-[#6338E8] font-bold text-[11px] flex items-center justify-center shrink-0">
                              {initialLetter}
                            </div>
                            <div className="min-w-0">
                              <div className="font-semibold text-[#171B35] text-xs leading-tight truncate max-w-[140px]">
                                {iss.studentName}
                              </div>
                              <div className="text-[10px] text-[#737995] truncate max-w-[140px] mt-0.5">
                                {iss.studentEmail}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3.5 whitespace-nowrap align-middle">
                          <div className="font-semibold text-[#171B35] text-xs leading-tight truncate max-w-[150px]">
                            {iss.resourceName}
                          </div>
                          <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded-md bg-[#EDE9FE] text-[#6338E8] font-medium text-[10px]">
                            {iss.category}
                          </span>
                        </td>
                        <td className="py-3 px-2.5 text-center whitespace-nowrap align-middle">
                          <span className="px-2 py-0.5 rounded-lg bg-[#EDE9FE] text-[#6338E8] font-semibold text-[11px] inline-block tabular-nums">
                            {iss.issuedQuantity} {iss.issuedQuantity === 1 ? 'Unit' : 'Units'}
                          </span>
                        </td>
                        <td className="py-3 px-3.5 whitespace-nowrap align-middle">
                          <div className="text-xs font-semibold text-[#171B35] tabular-nums">
                            Iss: {formatSlotDate(iss.issueDate)}
                          </div>
                          <div className="text-[11px] text-[#737995] tabular-nums mt-0.5">
                            Due: {formatSlotDate(iss.expectedReturnDate)}
                          </div>
                        </td>
                        <td className="py-3 px-3.5 whitespace-nowrap align-middle">
                          <IssueStatusBadge status={iss.status} />
                        </td>
                        <td className="py-3 px-3.5 text-right whitespace-nowrap align-middle">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <Link
                              href={`/admin/issue-return/${iss.id}`}
                              className="px-2.5 py-1.5 border border-[#E7E8F1] bg-white hover:bg-[#F5F6FC] text-[11px] font-semibold text-[#171B35] hover:text-[#6338E8] rounded-lg transition"
                            >
                              Dossier
                            </Link>
                            <Link
                              href="/admin/issue-return/returns"
                              className="px-3 py-1.5 bg-[#171B35] hover:bg-[#0F1225] text-white font-semibold text-[11px] rounded-lg transition inline-flex items-center gap-1"
                            >
                              <span>Returns</span>
                              <span>&rarr;</span>
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* Table Bottom Pagination Bar */}
        <div className="p-4 border-t border-[#ECE9FA] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#737995] bg-[#FAF9FF]/60">
          <span>
            Showing {activeRowCount === 0 ? 0 : 1} &ndash; {activeRowCount} of {activeRowCount}{' '}
            {activeTab === 'ready' ? 'dispatch request' : 'dispatched loan'}
            {activeRowCount === 1 ? '' : 's'}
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
      {viewingBooking && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0F1226]/60 backdrop-blur-sm p-3 sm:p-5 animate-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setViewingBooking(null);
          }}
        >
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] flex flex-col shadow-[0_24px_70px_rgba(23,26,53,0.32)] border border-[#DDD6FE]/80 overflow-hidden animate-modal-panel">
            <div className="bg-gradient-to-r from-[#171A35] via-[#2B2058] to-[#5B32E8] text-white p-5 flex items-start justify-between shrink-0">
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

            <div className="flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6 space-y-4 text-xs">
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
        </div>,
        document.body
      )}
    </div>
  );
}
