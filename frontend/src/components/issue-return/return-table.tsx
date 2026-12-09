'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { IssueRecord, IssueStatus } from '@/types/issue-return';
import { ResourceCategory } from '@/types/resource';
import { RESOURCE_CATEGORIES } from '@/lib/constants';
import IssueStatusBadge from './issue-status-badge';
import { SearchIcon, RotateCcwIcon, ClockIcon } from '@/components/ui/icons';

interface ReturnTableProps {
  issues: IssueRecord[];
  onOpenReturnModal: (issue: IssueRecord) => void;
}

export default function ReturnTable({ issues, onOpenReturnModal }: ReturnTableProps) {
  const [search, setSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<IssueStatus | 'All' | 'Active' | 'ReturnedGroup'>('Active');
  const [selectedCategory, setSelectedCategory] = useState<ResourceCategory | 'All'>('All');

  const activeCount = issues.filter((iss) => iss.outstandingQuantity > 0).length;
  const returnedCount = issues.filter(
    (iss) => iss.outstandingQuantity === 0 || iss.status === 'Returned'
  ).length;

  const filtered = issues.filter((iss) => {
    const matchesSearch =
      iss.id.toLowerCase().includes(search.toLowerCase()) ||
      iss.bookingReference.toLowerCase().includes(search.toLowerCase()) ||
      iss.studentName.toLowerCase().includes(search.toLowerCase()) ||
      iss.resourceName.toLowerCase().includes(search.toLowerCase());

    const matchesCat = selectedCategory === 'All' || iss.category === selectedCategory;

    let matchesStat = true;
    if (selectedStatus === 'Active') {
      matchesStat = iss.outstandingQuantity > 0;
    } else if (selectedStatus === 'ReturnedGroup') {
      matchesStat = iss.outstandingQuantity === 0 || iss.status === 'Returned';
    } else if (selectedStatus !== 'All') {
      matchesStat = iss.status === selectedStatus;
    }

    return matchesSearch && matchesCat && matchesStat;
  });

  const formatShortDate = (dateStr?: string) => {
    if (!dateStr) return '—';
    const d = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  return (
    <div className="bg-white/92 backdrop-blur-xl rounded-3xl border border-[#E2DCFD] shadow-[0_14px_38px_rgba(99,56,232,0.07)] overflow-hidden">
      {/* Unified Queue Tabs + Search & Filters Toolbar */}
      <div className="p-4 border-b border-[#ECE9FA] bg-gradient-to-r from-[#FAF8FF] via-white to-[#F7F5FF]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Segmented Queue Tabs */}
          <div className="inline-flex flex-wrap p-1 rounded-xl bg-[#F1EEFC] border border-[#E2DCFD] self-start">
            <button
              type="button"
              onClick={() => setSelectedStatus('Active')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                selectedStatus === 'Active'
                  ? 'bg-white text-[#5B32E8] shadow-xs'
                  : 'text-[#5A607F] hover:text-[#171B35]'
              }`}
            >
              <span>Active Loans</span>
              <span
                className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold tabular-nums ${
                  selectedStatus === 'Active' ? 'bg-[#EDE9FE] text-[#5B32E8]' : 'bg-white/70 text-[#5A607F]'
                }`}
              >
                {activeCount}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedStatus('ReturnedGroup')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                selectedStatus === 'ReturnedGroup'
                  ? 'bg-white text-[#5B32E8] shadow-xs'
                  : 'text-[#5A607F] hover:text-[#171B35]'
              }`}
            >
              <span>Completed</span>
              <span
                className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold tabular-nums ${
                  selectedStatus === 'ReturnedGroup'
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-white/70 text-[#5A607F]'
                }`}
              >
                {returnedCount}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedStatus('All')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                selectedStatus === 'All'
                  ? 'bg-white text-[#5B32E8] shadow-xs'
                  : 'text-[#5A607F] hover:text-[#171B35]'
              }`}
            >
              <span>All Loans</span>
              <span
                className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold tabular-nums ${
                  selectedStatus === 'All' ? 'bg-[#EDE9FE] text-[#5B32E8]' : 'bg-white/70 text-[#5A607F]'
                }`}
              >
                {issues.length}
              </span>
            </button>
          </div>

          {/* Full-flex Search + Filter Dropdown */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 lg:max-w-xl">
            <div className="relative flex-1">
              <SearchIcon size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737995]" />
              <input
                type="text"
                placeholder="Search issue ref, student, booking ref, equipment..."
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

              {(search || selectedStatus !== 'Active' || selectedCategory !== 'All') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setSelectedStatus('Active');
                    setSelectedCategory('All');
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
        {filtered.length === 0 ? (
          <div className="py-10 px-4 text-center text-[#737995]">
            <p className="font-extrabold text-[#171B35] text-sm">
              {selectedStatus === 'Active'
                ? 'No outstanding equipment in custody'
                : 'No matching return records'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 mt-3">
              {selectedStatus === 'Active' && returnedCount > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedStatus('ReturnedGroup')}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#5B32E8] to-[#7C4DFF] text-white text-xs font-bold shadow-sm cursor-pointer"
                >
                  View Completed ({returnedCount}) &rarr;
                </button>
              )}
              <Link
                href="/admin/issue-return/issue"
                className="px-4 py-2 rounded-xl bg-white border border-[#E2DCFD] text-[#171B35] text-xs font-bold"
              >
                Issue Desk
              </Link>
            </div>
          </div>
        ) : (
          filtered.map((iss) => (
            <div key={iss.id} className="p-4 space-y-3 bg-white">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <Link
                    href={`/admin/issue-return/${iss.id}`}
                    className="font-mono font-bold text-xs text-[#5B32E8] hover:underline block"
                  >
                    {iss.id}
                  </Link>
                  <span className="font-mono text-[10px] text-[#737995]">{iss.bookingReference}</span>
                </div>
                <IssueStatusBadge status={iss.status} />
              </div>
              <div>
                <p className="text-xs font-bold text-[#171B35]">{iss.studentName}</p>
                <p className="text-[11px] font-semibold text-[#5B32E8]">{iss.resourceName}</p>
              </div>
              <div className="flex items-center justify-between text-[11px] bg-[#FAF9FF] px-3 py-2 rounded-xl border border-[#ECE9FA] tabular-nums">
                <span className="font-mono font-bold text-[#171B35]">
                  Iss {iss.issuedQuantity} &bull; Ret {iss.returnedQuantity} &bull; Out {iss.outstandingQuantity}
                </span>
                <span className={iss.status === 'Overdue' ? 'text-rose-600 font-bold' : 'text-[#5A607F]'}>
                  Due {formatShortDate(iss.expectedReturnDate)}
                </span>
              </div>
              <div className={`grid gap-2 ${iss.outstandingQuantity > 0 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                <Link
                  href={`/admin/issue-return/${iss.id}`}
                  className="py-2 text-center border border-[#E7E8F1] bg-white text-xs font-bold text-[#171B35] rounded-xl"
                >
                  Dossier &rarr;
                </Link>
                {iss.outstandingQuantity > 0 && (
                  <button
                    type="button"
                    onClick={() => onOpenReturnModal(iss)}
                    className="py-2 bg-gradient-to-r from-[#059669] to-[#10B981] text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
                  >
                    Receive Return
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Structured Row & Column Return Table (Tablet & Desktop) */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-[#FAF9FF] border-b border-[#E2DCFD] divide-x divide-[#ECE9FA] text-[#5A607F] font-bold uppercase tracking-wider text-[10px]">
              <th className="py-3 px-3.5 whitespace-nowrap">Issue / Booking Ref</th>
              <th className="py-3 px-3.5 whitespace-nowrap">Student / Recipient</th>
              <th className="py-3 px-3.5 whitespace-nowrap">Resource Details</th>
              <th className="py-3 px-3 text-center whitespace-nowrap">Qty (Iss / Ret / Out)</th>
              <th className="py-3 px-3.5 whitespace-nowrap">Issue &amp; Due Dates</th>
              <th className="py-3 px-3.5 whitespace-nowrap">Status</th>
              <th className="py-3 px-3.5 text-right whitespace-nowrap">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ECE9FA]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 px-4 text-center text-[#737995]">
                  <div className="flex flex-col items-center justify-center max-w-md mx-auto">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mb-3">
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <p className="font-extrabold text-[#171B35] text-sm">
                      {selectedStatus === 'Active'
                        ? 'No outstanding equipment in custody'
                        : 'No matching return records'}
                    </p>
                    <p className="text-xs text-[#737995] mt-1 leading-relaxed">
                      {selectedStatus === 'Active'
                        ? 'All issued loans have been checked in and verified.'
                        : 'Try adjusting your search keywords or category filter.'}
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
                      {selectedStatus === 'Active' && returnedCount > 0 && (
                        <button
                          type="button"
                          onClick={() => setSelectedStatus('ReturnedGroup')}
                          className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#5B32E8] to-[#7C4DFF] text-white text-xs font-bold shadow-sm shadow-[#6338E8]/20 hover:-translate-y-0.5 transition cursor-pointer"
                        >
                          View Completed Returns ({returnedCount}) &rarr;
                        </button>
                      )}
                      <Link
                        href="/admin/issue-return/issue"
                        className="px-4 py-2 rounded-xl bg-white border border-[#E2DCFD] text-[#171B35] text-xs font-bold hover:bg-[#FAF8FF] transition"
                      >
                        Go to Issue Desk
                      </Link>
                    </div>
                  </div>
                </td>
              </tr>
            ) : (
              filtered.map((iss, rowIdx) => {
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
                      <Link
                        href={`/admin/bookings/${iss.bookingId}`}
                        className="font-mono text-[10px] text-[#737995] hover:text-[#171B35] block mt-0.5"
                      >
                        {iss.bookingReference}
                      </Link>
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
                      <div className="font-semibold text-[#171B35] text-xs leading-tight truncate max-w-[160px]">
                        {iss.resourceName}
                      </div>
                      <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded-md bg-[#EDE9FE] text-[#6338E8] font-medium text-[10px]">
                        {iss.category}
                      </span>
                    </td>

                    <td className="py-3 px-3 text-center whitespace-nowrap align-middle">
                      <div className="inline-flex items-center gap-1.5 font-mono text-xs tabular-nums">
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 text-[#5A607F] font-semibold" title="Issued">
                          {iss.issuedQuantity}
                        </span>
                        <span className="text-slate-300">/</span>
                        <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold" title="Returned">
                          {iss.returnedQuantity}
                        </span>
                        <span className="text-slate-300">/</span>
                        <span
                          className={`px-1.5 py-0.5 rounded font-bold ${
                            iss.outstandingQuantity > 0
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                          title="Outstanding Balance"
                        >
                          {iss.outstandingQuantity}
                        </span>
                      </div>
                    </td>

                    <td className="py-3 px-3.5 whitespace-nowrap align-middle">
                      <div className="text-[11px] text-[#5A607F] tabular-nums">
                        Iss: <span className="font-semibold text-[#171B35]">{formatShortDate(iss.issueDate)}</span>
                      </div>
                      <div className="text-[11px] text-[#5A607F] flex items-center gap-1 mt-0.5 tabular-nums">
                        <ClockIcon
                          size={11}
                          className={iss.status === 'Overdue' ? 'text-rose-600 shrink-0' : 'text-[#8B93B0] shrink-0'}
                        />
                        <span>Due:</span>
                        <span
                          className={`font-semibold ${
                            iss.status === 'Overdue' ? 'text-rose-600 font-bold' : 'text-[#171B35]'
                          }`}
                        >
                          {formatShortDate(iss.expectedReturnDate)}
                        </span>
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
                          Dossier &rarr;
                        </Link>
                        {iss.outstandingQuantity > 0 && (
                          <button
                            type="button"
                            onClick={() => onOpenReturnModal(iss)}
                            className="px-3.5 py-1.5 bg-gradient-to-r from-[#059669] to-[#10B981] hover:from-[#047857] hover:to-[#059669] text-white font-bold text-[11px] rounded-lg shadow-2xs transition inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <RotateCcwIcon size={12} />
                            <span>Receive Return</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Table Footer */}
      <div className="p-4 border-t border-[#ECE9FA] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#737995] bg-[#FAF9FF]/60">
        <span>
          Showing {filtered.length === 0 ? 0 : 1} &ndash; {filtered.length} of {filtered.length} loan record
          {filtered.length === 1 ? '' : 's'}
        </span>
        <Link
          href="/admin/issue-return/history"
          className="text-xs font-bold text-[#5B32E8] hover:underline"
        >
          View Audit History &rarr;
        </Link>
      </div>
    </div>
  );
}
