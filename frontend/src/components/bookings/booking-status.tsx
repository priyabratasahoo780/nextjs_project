import React from 'react';

export type BookingStatusType =
  | 'Confirmed'
  | 'Pending'
  | 'Active'
  | 'Completed'
  | 'Cancelled'
  | 'Rejected';

interface BookingStatusProps {
  status: BookingStatusType;
  size?: 'sm' | 'md';
}

const statusStyles: Record<BookingStatusType, { bg: string; text: string; border: string }> = {
  Confirmed: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
  },
  Active: {
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    border: 'border-blue-200',
  },
  Pending: {
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
  },
  Completed: {
    bg: 'bg-slate-100',
    text: 'text-slate-700',
    border: 'border-slate-200',
  },
  Cancelled: {
    bg: 'bg-red-50',
    text: 'text-red-700',
    border: 'border-red-200',
  },
  Rejected: {
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
  },
};

export default function BookingStatus({ status, size = 'sm' }: BookingStatusProps) {
  const currentStyle = statusStyles[status] || statusStyles.Pending;

  const sizeClass =
    size === 'sm'
      ? 'px-2.5 py-0.5 text-xs'
      : 'px-3 py-1 text-sm font-semibold';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${currentStyle.bg} ${currentStyle.text} ${currentStyle.border} ${sizeClass}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

