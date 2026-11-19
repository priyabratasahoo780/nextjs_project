'use client';

import React from 'react';
import { Booking, BookingStatus } from '@/types/booking';

interface StatusDistributionChartProps {
  bookings: Booking[];
}

export default function StatusDistributionChart({
  bookings,
}: StatusDistributionChartProps) {
  const statuses: { status: BookingStatus; label: string; color: string; bg: string }[] = [
    { status: 'Approved', label: 'Approved', color: 'bg-emerald-500', bg: 'text-emerald-700 bg-emerald-50' },
    { status: 'Pending', label: 'Pending Review', color: 'bg-amber-500', bg: 'text-amber-700 bg-amber-50' },
    { status: 'Completed', label: 'Completed', color: 'bg-blue-600', bg: 'text-blue-700 bg-blue-50' },
    { status: 'Cancelled', label: 'Cancelled', color: 'bg-slate-400', bg: 'text-slate-700 bg-slate-100' },
    { status: 'Rejected', label: 'Rejected', color: 'bg-rose-500', bg: 'text-rose-700 bg-rose-50' },
  ];

  const total = bookings.length || 1;

  const data = statuses.map((s) => {
    const count = bookings.filter((b) => b.status === s.status).length;
    const percentage = Math.round((count / total) * 100);
    return { ...s, count, percentage };
  });

  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-2xs space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <h3 className="font-extrabold text-slate-900 text-base">Booking Status Breakdown</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Overview of approval throughput and reservation lifecycle
          </p>
        </div>
        <span className="text-xs font-mono font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
          {bookings.length} Total Records
        </span>
      </div>

      {/* Segmented Bar */}
      <div className="w-full h-3 rounded-full overflow-hidden flex bg-slate-100 shadow-inner">
        {bookings.length === 0 ? (
          <div className="w-full h-full bg-slate-200/60" />
        ) : (
          data.map((item) =>
            item.count > 0 ? (
              <div
                key={item.status}
                style={{ width: `${item.percentage}%` }}
                className={`${item.color} h-full transition-all duration-300 first:rounded-l-full last:rounded-r-full`}
                title={`${item.label}: ${item.count} (${item.percentage}%)`}
              />
            ) : null
          )
        )}
      </div>

      {/* Breakdown Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2">
        {data.map((item) => (
          <div
            key={item.status}
            className={`p-3 rounded-2xl border border-slate-200/60 ${item.bg} flex items-center justify-between transition-all hover:scale-[1.02]`}
          >
            <div className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${item.color} shadow-xs`} />
              <span className="text-xs font-bold">{item.label}</span>
            </div>
            <span className="font-mono font-extrabold text-sm">{item.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
