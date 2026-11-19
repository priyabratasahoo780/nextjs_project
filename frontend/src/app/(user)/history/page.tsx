'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { bookingStore } from '@/store/booking-store';
import { Booking } from '@/types/booking';
import BookingStatusBadge from '@/components/bookings/booking-status';
import { CalendarIcon, ClockIcon } from '@/components/ui/icons';

export default function HistoryPage() {
  const [bookings, setBookings] = useState<Booking[]>(() => bookingStore.getAll());

  useEffect(() => {
    const unsub = bookingStore.subscribe(() => setBookings(bookingStore.getAll()));
    return () => unsub();
  }, []);

  const historyBookings = bookings.filter(
    (b) => b.status === 'Completed' || b.status === 'Cancelled' || b.status === 'Rejected'
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Past Booking & Equipment Return History
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Historical log of completed loans, equipment check-ins, and return condition assessments.
        </p>
      </div>

      {historyBookings.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-2xl border border-slate-200">
          <p className="text-sm text-slate-500">No completed or past reservations recorded yet.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                <tr>
                  <th className="p-4">Reference</th>
                  <th className="p-4">Resource</th>
                  <th className="p-4">Date & Time</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Return Condition</th>
                  <th className="p-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {historyBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/60 transition">
                    <td className="p-4 font-mono font-bold text-slate-700">{b.bookingReference}</td>
                    <td className="p-4 font-semibold text-slate-900">
                      <div>{b.resourceName}</div>
                      <div className="text-[11px] text-slate-400 font-normal">{b.category}</div>
                    </td>
                    <td className="p-4 text-slate-600">
                      <div>{b.date}</div>
                      <div className="text-[11px] text-slate-400">{b.startTime} - {b.endTime}</div>
                    </td>
                    <td className="p-4">
                      <BookingStatusBadge status={b.status} />
                    </td>
                    <td className="p-4">
                      {b.returnedCondition ? (
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-semibold border ${
                            b.returnedCondition === 'Excellent'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : b.returnedCondition === 'Good'
                              ? 'bg-blue-50 text-blue-700 border-blue-200'
                              : b.returnedCondition === 'Damaged'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}
                        >
                          {b.returnedCondition}
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <Link
                        href={`/bookings/${b.id}`}
                        className="px-3 py-1.5 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-100 font-medium transition"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
