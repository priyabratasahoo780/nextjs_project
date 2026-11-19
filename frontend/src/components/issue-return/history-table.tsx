'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ReturnRecord, ReturnCondition, IssueStatus } from '@/types/issue-return';
import ConditionBadge from './condition-badge';
import IssueStatusBadge from './issue-status-badge';
import { SearchIcon, FileTextIcon, ClockIcon } from '@/components/ui/icons';

interface HistoryTableProps {
  returns: ReturnRecord[];
}

export default function HistoryTable({ returns }: HistoryTableProps) {
  const [search, setSearch] = useState('');
  const [conditionFilter, setConditionFilter] = useState<ReturnCondition | 'All'>('All');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');

  const filtered = returns
    .filter((ret) => {
      const matchesSearch =
        ret.id.toLowerCase().includes(search.toLowerCase()) ||
        ret.issueReference.toLowerCase().includes(search.toLowerCase()) ||
        ret.bookingReference.toLowerCase().includes(search.toLowerCase()) ||
        ret.studentName.toLowerCase().includes(search.toLowerCase()) ||
        ret.resourceName.toLowerCase().includes(search.toLowerCase());

      const matchesCond = conditionFilter === 'All' || ret.condition === conditionFilter;

      return matchesSearch && matchesCond;
    })
    .sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });

  return (
    <div className="space-y-4">
      {/* Search & Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <SearchIcon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search return ID, issue ref, student..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <select
            value={conditionFilter}
            onChange={(e) => setConditionFilter(e.target.value as any)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:bg-white focus:outline-hidden"
          >
            <option value="All">All Conditions</option>
            <option value="Excellent">Excellent</option>
            <option value="Good">Good</option>
            <option value="Damaged">Damaged</option>
            <option value="Missing">Missing</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:bg-white focus:outline-hidden"
          >
            <option value="newest">Sort: Newest Returns First</option>
            <option value="oldest">Sort: Oldest Returns First</option>
          </select>

          {(search || conditionFilter !== 'All') && (
            <button
              onClick={() => {
                setSearch('');
                setConditionFilter('All');
              }}
              className="px-3 py-2 text-xs font-bold text-slate-500 hover:text-slate-800 transition cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                <th className="py-3.5 px-4">Return ID</th>
                <th className="py-3.5 px-4">Issue & Booking Ref</th>
                <th className="py-3.5 px-4">Borrower</th>
                <th className="py-3.5 px-4">Equipment</th>
                <th className="py-3.5 px-4 text-center">Batch Returned</th>
                <th className="py-3.5 px-4">Check-in Date</th>
                <th className="py-3.5 px-4">Condition</th>
                <th className="py-3.5 px-4">Inspection Remarks</th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    <p className="font-semibold text-slate-600 text-sm">No return audit records found</p>
                    <p className="text-xs text-slate-400 mt-1">Processed check-ins will appear here with condition audit details.</p>
                  </td>
                </tr>
              ) : (
                filtered.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4 font-mono font-bold text-emerald-700">{r.id}</td>
                    <td className="py-3 px-4">
                      <div className="font-mono font-bold text-blue-600">
                        <Link href={`/admin/issue-return/${r.issueId}`} className="hover:underline">
                          {r.issueReference}
                        </Link>
                      </div>
                      <div className="font-mono text-[11px] text-slate-400 mt-0.5">{r.bookingReference}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{r.studentName}</div>
                      <div className="text-[11px] text-slate-500 font-mono">{r.studentEmail}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-800 line-clamp-1">{r.resourceName}</div>
                      <span className="text-[10px] text-slate-400">{r.category}</span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="font-mono font-bold text-slate-900">
                        +{r.returningQuantity} unit(s)
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {r.outstandingAfterReturn === 0 ? (
                          <span className="text-emerald-600 font-bold">0 remaining</span>
                        ) : (
                          <span className="text-amber-600 font-bold">{r.outstandingAfterReturn} remaining</span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-700">
                      <div className="flex items-center gap-1.5">
                        <ClockIcon size={12} className="text-slate-400" />
                        <span>{r.actualReturnDate}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <ConditionBadge condition={r.condition as any} />
                    </td>
                    <td className="py-3 px-4 max-w-xs">
                      {r.condition === 'Damaged' && (
                        <p className="text-[11px] text-amber-800 font-medium">
                          <span className="font-bold">Damage:</span> {r.damageDescription}
                        </p>
                      )}
                      {r.condition === 'Missing' && (
                        <p className="text-[11px] text-rose-800 font-medium">
                          <span className="font-bold">Missing:</span> {r.missingReason}
                        </p>
                      )}
                      {r.adminNotes && (
                        <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">{r.adminNotes}</p>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link
                        href={`/admin/issue-return/${r.issueId}`}
                        className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition inline-block"
                      >
                        File &rarr;
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
