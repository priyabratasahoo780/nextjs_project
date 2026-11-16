'use client';

import React, { use } from 'react';
import Link from 'next/link';

export default function BookingDetailPage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  const resolvedParams = use(params);
  const bookingId = resolvedParams.bookingId;

  const booking = {
    id: bookingId,
    resourceTitle: 'Conference Room B (AV Equipped)',
    category: 'Meeting Rooms',
    location: 'Building 1, 2nd Floor, Room 204',
    date: 'Nov 17, 2026',
    timeSlot: '10:00 AM - 12:30 PM',
    status: 'Confirmed',
    purpose: 'Senior design sprint and interactive prototype review with project faculty mentor.',
    department: 'School of Design & Computing',
    bookedOn: 'Nov 14, 2026, 03:45 PM',
    passcode: 'RH-98214',
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <Link href="/bookings" className="hover:text-blue-600 transition">
          &larr; Back to My Bookings
        </Link>
        <span>/</span>
        <span className="font-mono text-slate-900 font-medium">{booking.id}</span>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Header */}
        <div className="p-6 sm:p-8 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-slate-400">{booking.id}</span>
              <span className="text-xs px-2.5 py-0.5 rounded-full border font-semibold bg-emerald-50 text-emerald-700 border-emerald-200">
                {booking.status}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mt-2">
              {booking.resourceTitle}
            </h1>
            <p className="text-xs text-slate-500 mt-1">Booked on {booking.bookedOn}</p>
          </div>

          <div className="text-right">
            <span className="text-xs text-slate-400 block">Check-in Access Code</span>
            <span className="font-mono text-lg font-bold text-blue-600 tracking-wider">
              {booking.passcode}
            </span>
          </div>
        </div>

        {/* Details Grid */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Date & Time</p>
              <p className="font-medium text-slate-900 mt-1">📅 {booking.date}</p>
              <p className="text-slate-600 text-xs mt-0.5">⏱ {booking.timeSlot}</p>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Location</p>
              <p className="font-medium text-slate-900 mt-1">📍 {booking.location}</p>
              <p className="text-slate-600 text-xs mt-0.5">{booking.category}</p>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Department</p>
              <p className="font-medium text-slate-900 mt-1">{booking.department}</p>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Checkout Status</p>
              <p className="font-medium text-slate-900 mt-1">Pending Check-in on Arrival</p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Purpose / Notes</p>
            <p className="text-sm text-slate-700 mt-2 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-100">
              {booking.purpose}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-100 text-xs text-blue-900 space-y-1">
            <p className="font-semibold">Important Check-in Instructions:</p>
            <p>Show your Check-in Code <strong>{booking.passcode}</strong> to the room scanner or lab supervisor upon arrival to activate access.</p>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <button
              onClick={() => window.print()}
              className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition cursor-pointer"
            >
              Print Confirmation
            </button>
            <button
              onClick={() => alert('Cancellation request submitted')}
              className="px-4 py-2 text-xs font-medium text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition cursor-pointer"
            >
              Cancel Reservation
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
