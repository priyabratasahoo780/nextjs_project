import React from 'react';
import { BookingStatus as BookingStatusType } from '../../types/booking';

interface BookingStatusProps {
  status: BookingStatusType;
  size?: 'sm' | 'md';
}

const statusStyles: Record<BookingStatusType, { bg: string; text: string; border: string; dot: string }> = {
  Approved: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    dot: 'bg-emerald-500',
  },
  Pending: {
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
    dot: 'bg-amber-500',
  },
  Rejected: {
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
    dot: 'bg-rose-500',
  },
  Completed: {
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    border: 'border-blue-200',
    dot: 'bg-blue-500',
  },
  Cancelled: {
    bg: 'bg-slate-100',
    text: 'text-slate-600',
    border: 'border-slate-200',
    dot: 'bg-slate-400',
  },
};

export default function BookingStatusBadge({ status, size = 'sm' }: BookingStatusProps) {
  const currentStyle = statusStyles[status] || statusStyles.Pending;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${
        currentStyle.bg
      } ${currentStyle.text} ${currentStyle.border} ${
        size === 'md' ? 'px-3 py-1 text-xs' : 'px-2.5 py-0.5 text-[11px]'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${currentStyle.dot}`} />
      {status}
    </span>
  );
}
