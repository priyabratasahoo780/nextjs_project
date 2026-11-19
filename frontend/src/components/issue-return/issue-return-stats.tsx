'use client';

import React from 'react';
import { IssueReturnStatsData } from '@/types/issue-return';
import {
  IssueReturnIcon,
  RotateCcwIcon,
  AlertTriangleIcon,
  CheckCircleIcon,
  XCircleIcon,
} from '@/components/ui/icons';

interface IssueReturnStatsProps {
  stats: IssueReturnStatsData;
}

export default function IssueReturnStats({ stats }: IssueReturnStatsProps) {
  const statItems = [
    {
      label: 'Total Issued Loans',
      value: stats.totalIssued,
      desc: 'Cumulative checkouts',
      icon: IssueReturnIcon,
      color: 'text-blue-600',
      bg: 'bg-blue-50 border-blue-200',
    },
    {
      label: 'Currently In Use',
      value: stats.currentlyIssued,
      desc: 'Active student loans',
      icon: RotateCcwIcon,
      color: 'text-indigo-600',
      bg: 'bg-indigo-50 border-indigo-200',
    },
    {
      label: 'Returned & Cleared',
      value: stats.returned,
      desc: 'Full check-ins completed',
      icon: CheckCircleIcon,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50 border-emerald-200',
    },
    {
      label: 'Partially Returned',
      value: stats.partiallyReturned,
      desc: 'Outstanding units pending',
      icon: RotateCcwIcon,
      color: 'text-purple-600',
      bg: 'bg-purple-50 border-purple-200',
    },
    {
      label: 'Overdue Returns',
      value: stats.overdue,
      desc: 'Passed expected deadline',
      icon: AlertTriangleIcon,
      color: 'text-rose-600',
      bg: 'bg-rose-50 border-rose-200',
      highlight: stats.overdue > 0,
    },
    {
      label: 'Damaged Quarantined',
      value: stats.damaged,
      desc: 'Awaiting repair/service',
      icon: AlertTriangleIcon,
      color: 'text-amber-700',
      bg: 'bg-amber-50 border-amber-200',
    },
    {
      label: 'Hardware Missing',
      value: stats.missing,
      desc: 'Unreturned lost items',
      icon: XCircleIcon,
      color: 'text-red-700',
      bg: 'bg-red-50 border-red-200',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 sm:gap-4">
      {statItems.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.label}
            className={`p-4 rounded-3xl border transition-all duration-200 shadow-2xs hover:shadow-md hover:-translate-y-0.5 flex flex-col justify-between ${
              item.highlight
                ? 'bg-rose-50/70 border-rose-300 ring-2 ring-rose-200'
                : 'bg-white border-slate-200/90'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest truncate" title={item.label}>
                  {item.label}
                </span>
                <div className={`p-1.5 rounded-xl shrink-0 ${item.bg}`}>
                  <Icon size={14} className={item.color} />
                </div>
              </div>
              <p className={`text-2xl sm:text-3xl font-black tracking-tight ${item.color}`}>
                {item.value}
              </p>
            </div>
            <p className="text-[10px] font-medium text-slate-400 mt-2 truncate" title={item.desc}>
              {item.desc}
            </p>
          </div>
        );
      })}
    </div>
  );
}
