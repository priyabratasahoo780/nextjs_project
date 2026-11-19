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
  const [selectedStatus, setSelectedStatus] = useState<IssueStatus | 'All' | 'Active'>('Active');
  const [selectedCategory, setSelectedCategory] = useState<ResourceCategory | 'All'>('All');

  // Filter issues based on search, status, category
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
    } else if (selectedStatus !== 'All') {
      matchesStat = iss.status === selectedStatus;
    }

    return matchesSearch && matchesCat && matchesStat;
  });

  return (
    <div className="space-y-4">
      {/* Search & Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <SearchIcon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search issue ref, student, booking ref..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value as any)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:bg-white focus:outline-hidden"
          >
            <option value="Active">Outstanding / Active Loans</option>
            <option value="All">All Loan Records</option>
            <option value="Issued">Issued</option>
            <option value="Partially Returned">Partially Returned</option>
            <option value="Overdue">Overdue</option>
            <option value="Returned">Returned</option>
          </select>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value as ResourceCategory | 'All')}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:bg-white focus:outline-hidden"
          >
            <option value="All">All Categories</option>
            {RESOURCE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          {(search || selectedStatus !== 'Active' || selectedCategory !== 'All') && (
            <button
              onClick={() => {
                setSearch('');
                setSelectedStatus('Active');
                setSelectedCategory('All');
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
                <th className="py-3.5 px-4">Issue Ref</th>
                <th className="py-3.5 px-4">Booking Ref</th>
                <th className="py-3.5 px-4">Student Name</th>
                <th className="py-3.5 px-4">Resource Details</th>
                <th className="py-3.5 px-4 text-center">Quantities (Iss / Ret / Out)</th>
                <th className="py-3.5 px-4">Dates</th>
                <th className="py-3.5 px-4">Return Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <p className="font-semibold text-slate-600 text-sm">No issued loan records found</p>
                    <p className="text-xs text-slate-400 mt-1">All units may be fully returned or check filter parameters.</p>
                  </td>
                </tr>
              ) : (
                filtered.map((iss) => (
                  <tr key={iss.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">
                      <Link href={`/admin/issue-return/${iss.id}`} className="hover:underline text-blue-600">
                        {iss.id}
                      </Link>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600">
                      <Link href={`/admin/bookings/${iss.bookingId}`} className="hover:underline">
                        {iss.bookingReference}
                      </Link>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{iss.studentName}</div>
                      <div className="text-[11px] text-slate-500 font-mono">{iss.studentEmail}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-800 line-clamp-1">{iss.resourceName}</div>
                      <span className="text-[10px] text-slate-400">{iss.category}</span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="inline-flex items-center gap-1.5 font-mono text-xs">
                        <span className="text-slate-500" title="Issued">{iss.issuedQuantity}</span>
                        <span className="text-slate-300">/</span>
                        <span className="text-emerald-600 font-bold" title="Returned">{iss.returnedQuantity}</span>
                        <span className="text-slate-300">/</span>
                        <span
                          className={`font-bold px-1.5 py-0.5 rounded-sm ${
                            iss.outstandingQuantity > 0 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'
                          }`}
                          title="Outstanding Balance"
                        >
                          {iss.outstandingQuantity}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-[11px] text-slate-600">
                        Iss: <span className="font-medium text-slate-800">{iss.issueDate}</span>
                      </div>
                      <div className="text-[11px] text-slate-600 flex items-center gap-1 mt-0.5">
                        <ClockIcon size={11} className={iss.status === 'Overdue' ? 'text-rose-600' : 'text-slate-400'} />
                        Due: <span className={`font-semibold ${iss.status === 'Overdue' ? 'text-rose-600 font-bold' : 'text-slate-800'}`}>
                          {iss.expectedReturnDate}
                        </span>
                      </div>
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
                          File &rarr;
                        </Link>
                        {iss.outstandingQuantity > 0 && (
                          <button
                            type="button"
                            onClick={() => onOpenReturnModal(iss)}
                            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                          >
                            <RotateCcwIcon size={13} />
                            <span>Receive Return</span>
                          </button>
                        )}
                      </div>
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
