'use client';

import React from 'react';
import { Booking } from '@/types/booking';
import { ClockIcon } from '@/components/ui/icons';

interface ActivityItem {
  id: string;
  type: string;
  title: string;
  detail: string;
  timestamp: string;
  badge: { label: string; bg: string; text: string };
}

interface AdminActivityLogProps {
  bookings: Booking[];
}

export default function AdminActivityLog({ bookings = [] }: AdminActivityLogProps) {
  // Generate real dynamic activity items from actual bookings
  const activities: ActivityItem[] = bookings.slice(0, 5).map((b, idx) => {
    let title = 'Booking Request Received';
    let label = 'New Request';
    let bg = 'bg-blue-50';
    let text = 'text-blue-700';

    if (b.status === 'Approved') {
      title = 'Reservation Approved & Cleared';
      label = 'Approved';
      bg = 'bg-emerald-50';
      text = 'text-emerald-700';
    } else if (b.status === 'Rejected') {
      title = 'Reservation Declined';
      label = 'Declined';
      bg = 'bg-rose-50';
      text = 'text-rose-700';
    } else if (b.status === 'Completed') {
      title = 'Equipment Return Logged';
      label = 'Returned';
      bg = 'bg-indigo-50';
      text = 'text-indigo-700';
    } else if (b.status === 'Cancelled') {
      title = 'Booking Cancelled';
      label = 'Cancelled';
      bg = 'bg-slate-100';
      text = 'text-slate-700';
    }

    return {
      id: b.id || `act-${idx}`,
      type: b.status.toLowerCase(),
      title,
      detail: `${b.userName} • ${b.resourceName} (${b.quantity} unit${b.quantity > 1 ? 's' : ''})`,
      timestamp: b.date || 'Recent',
      badge: { label, bg, text },
    };
  });

  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-2xs space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <h3 className="font-extrabold text-slate-900 text-base">Live Activity Audit</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Operational activity feed across facilities and reservation desk
          </p>
        </div>
        <span className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold">
          <ClockIcon size={13} />
          <span>Real-time Log</span>
        </span>
      </div>

      <div className="space-y-3 pt-1">
        {activities.length === 0 ? (
          <div className="py-12 px-4 text-center flex flex-col items-center justify-center">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mb-2.5 text-2xl shadow-inner border border-slate-200/60">
              ⚡
            </div>
            <p className="text-xs font-black text-slate-800">Activity Stream Inactive</p>
            <p className="text-[11px] text-slate-400 mt-1 max-w-xs leading-relaxed">
              No reservation events on record yet. When students submit requests, loan checkouts, or returns, events will stream here live.
            </p>
          </div>
        ) : (
          activities.map((item) => (
            <div
              key={item.id}
              className="p-3.5 rounded-2xl border border-slate-100 hover:border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition flex items-start justify-between gap-3 text-xs"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded border border-black/5 ${item.badge.bg} ${item.badge.text}`}
                  >
                    {item.badge.label}
                  </span>
                  <span className="font-bold text-slate-900 truncate">{item.title}</span>
                </div>
                <p className="text-slate-600 leading-snug">{item.detail}</p>
              </div>

              <span className="text-[10px] text-slate-400 font-medium shrink-0 pt-0.5">
                {item.timestamp}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
