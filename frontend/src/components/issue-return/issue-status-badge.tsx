import React from 'react';
import { IssueStatus } from '@/types/issue-return';

interface IssueStatusBadgeProps {
  status: IssueStatus;
  className?: string;
}

const statusConfig: Record<
  IssueStatus,
  { label: string; bg: string; text: string; border: string; dot: string }
> = {
  Issued: {
    label: 'Issued / In Use',
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    border: 'border-blue-200',
    dot: 'bg-blue-500',
  },
  'Partially Returned': {
    label: 'Partially Returned',
    bg: 'bg-purple-50',
    text: 'text-purple-700',
    border: 'border-purple-200',
    dot: 'bg-purple-500',
  },
  Returned: {
    label: 'Returned & Audited',
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    dot: 'bg-emerald-500',
  },
  Overdue: {
    label: 'Overdue Return',
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-300',
    dot: 'bg-rose-600 animate-ping',
  },
  Damaged: {
    label: 'Damaged Quarantined',
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-300',
    dot: 'bg-amber-600',
  },
  Missing: {
    label: 'Hardware Missing',
    bg: 'bg-slate-900',
    text: 'text-rose-300',
    border: 'border-slate-800',
    dot: 'bg-rose-500',
  },
};

export default function IssueStatusBadge({ status, className = '' }: IssueStatusBadgeProps) {
  const config = statusConfig[status] || statusConfig.Issued;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold tracking-wide ${config.bg} ${config.text} ${config.border} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      <span>{config.label}</span>
    </span>
  );
}
