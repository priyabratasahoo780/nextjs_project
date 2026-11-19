'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { IssueRecord } from '@/types/issue-return';
import IssueStatusBadge from './issue-status-badge';
import { AlertTriangleIcon, RotateCcwIcon, SearchIcon, ClockIcon } from '@/components/ui/icons';

interface OverdueTableProps {
  issues: IssueRecord[];
  onOpenReturnModal: (issue: IssueRecord) => void;
}

export default function OverdueTable({ issues, onOpenReturnModal }: OverdueTableProps) {
  const [filterMode, setFilterMode] = useState<'All' | 'Due Today' | 'Overdue' | 'Returned' | 'Partially Returned'>('Overdue');
  const [search, setSearch] = useState('');

  const todayStr = new Date().toISOString().split('T')[0];
  const todayTime = new Date(todayStr).getTime();

  // Compute days overdue dynamically
  const augmented = issues.map((iss) => {
    const expTime = new Date(iss.expectedReturnDate).getTime();
    const diffDays = Math.floor((todayTime - expTime) / (1000 * 60 * 60 * 24));
    const isOverdue = iss.outstandingQuantity > 0 && iss.expectedReturnDate < todayStr;
    const isDueToday = iss.outstandingQuantity > 0 && iss.expectedReturnDate === todayStr;

    return {
      ...iss,
      diffDays,
      isOverdue,
      isDueToday,
    };
  });

  const filtered = augmented.filter((iss) => {
    const matchesSearch =
      iss.id.toLowerCase().includes(search.toLowerCase()) ||
      iss.studentName.toLowerCase().includes(search.toLowerCase()) ||
      iss.resourceName.toLowerCase().includes(search.toLowerCase());

    let matchesFilter = true;
    if (filterMode === 'Overdue') {
      matchesFilter = iss.isOverdue;
    } else if (filterMode === 'Due Today') {
      matchesFilter = iss.isDueToday;
    } else if (filterMode === 'Returned') {
      matchesFilter = iss.status === 'Returned';
    } else if (filterMode === 'Partially Returned') {
      matchesFilter = iss.status === 'Partially Returned';
    }

    return matchesSearch && matchesFilter;
  });

  const overdueCount = augmented.filter((i) => i.isOverdue).length;
  const dueTodayCount = augmented.filter((i) => i.isDueToday).length;

  return (
    <div className="space-y-4">
      {/* Alert Header Banner if items overdue */}
      {overdueCount > 0 && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-rose-100 rounded-xl text-rose-600">
              <AlertTriangleIcon size={20} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-rose-900">
                Action Required: {overdueCount} Hardware Asset(s) Past Return Deadline
              </h4>
              <p className="text-xs text-rose-700">
                Automated overdue notices have been queued for students. Please contact borrowers or initiate recovery.
              </p>
            </div>
          </div>
          <span className="hidden sm:inline-block px-3 py-1 bg-rose-600 text-white text-xs font-bold rounded-xl shadow-xs">
            High Priority
          </span>
        </div>
      )}

      {/* Filter Tabs & Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {(['Overdue', 'Due Today', 'Partially Returned', 'Returned', 'All'] as const).map((tab) => {
            const isSelected = filterMode === tab;
            let badge = null;
            if (tab === 'Overdue') badge = overdueCount;
            if (tab === 'Due Today') badge = dueTodayCount;

            return (
              <button
                key={tab}
                onClick={() => setFilterMode(tab)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  isSelected
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <span>{tab}</span>
                {badge !== null && badge > 0 && (
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                      isSelected
                        ? tab === 'Overdue'
                          ? 'bg-rose-500 text-white'
                          : 'bg-amber-400 text-slate-900'
                        : tab === 'Overdue'
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72">
          <SearchIcon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search overdue items..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                <th className="py-3.5 px-4">Student & Contact</th>
                <th className="py-3.5 px-4">Equipment Name</th>
                <th className="py-3.5 px-4">Issue Reference</th>
                <th className="py-3.5 px-4">Expected Deadline</th>
                <th className="py-3.5 px-4 text-center">Days Overdue</th>
                <th className="py-3.5 px-4 text-center">Outstanding Qty</th>
                <th className="py-3.5 px-4">Overdue Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <p className="font-semibold text-slate-600 text-sm">No records match filter: {filterMode}</p>
                    <p className="text-xs text-slate-400 mt-1">Equipment check-in compliance is currently clean.</p>
                  </td>
                </tr>
              ) : (
                filtered.map((iss) => {
                  const isPast = iss.diffDays > 0 && iss.outstandingQuantity > 0;

                  return (
                    <tr
                      key={iss.id}
                      className={`transition ${
                        isPast ? 'bg-rose-50/30 hover:bg-rose-50/60' : 'hover:bg-slate-50/70'
                      }`}
                    >
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{iss.studentName}</div>
                        <div className="text-[11px] text-slate-500 font-mono">{iss.studentEmail}</div>
                        <div className="text-[10px] text-slate-400">{iss.department}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900 line-clamp-1">{iss.resourceName}</div>
                        <span className="text-[10px] text-slate-400">{iss.category}</span>
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-slate-800">
                        <Link href={`/admin/issue-return/${iss.id}`} className="hover:underline text-blue-600">
                          {iss.id}
                        </Link>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                          <ClockIcon size={12} className={isPast ? 'text-rose-600' : 'text-slate-400'} />
                          <span>{iss.expectedReturnDate}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center">
                        {isPast ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-rose-600 text-white rounded-lg font-mono font-extrabold text-xs shadow-xs animate-pulse">
                            +{iss.diffDays} day{iss.diffDays === 1 ? '' : 's'}
                          </span>
                        ) : iss.isDueToday ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-100 text-amber-800 rounded-lg font-bold text-xs">
                            Due Today
                          </span>
                        ) : (
                          <span className="text-slate-400 font-mono">—</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center font-mono font-bold text-slate-900">
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md">
                          {iss.outstandingQuantity} of {iss.issuedQuantity}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <IssueStatusBadge status={iss.status} />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/admin/issue-return/${iss.id}`}
                            className="px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
                          >
                            Inspect
                          </Link>
                          {iss.outstandingQuantity > 0 && (
                            <button
                              type="button"
                              onClick={() => onOpenReturnModal(iss)}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                            >
                              <RotateCcwIcon size={13} />
                              <span>Receive</span>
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
      </div>
    </div>
  );
}
