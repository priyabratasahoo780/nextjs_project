'use client';

import React, { useState, use } from 'react';
import Link from 'next/link';

export default function AdminBookingDetailPage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  const resolvedParams = use(params);
  const bookingId = resolvedParams.bookingId;

  const [status, setStatus] = useState<'Pending' | 'Confirmed' | 'Active' | 'Completed' | 'Rejected'>('Pending');

  const booking = {
    id: bookingId,
    userName: 'Sarah Jenkins',
    userEmail: 'sarah.j@university.edu',
    studentId: 'STU-2023-4109',
    department: 'School of Media & Communication',
    resourceTitle: 'Sony Alpha FX3 Cinema Camera Kit',
    assetTag: 'AST-CAM-03',
    location: 'Media Desk, Room 10',
    requestedDate: 'Nov 19, 2026',
    timeSlot: '02:00 PM - 06:00 PM',
    purpose: 'Senior capstone thesis shoot — documentary interviews in campus soundstage B.',
    createdOn: 'Nov 15, 2026, 11:20 AM',
    userReliabilityScore: '98% (No previous late returns)',
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <Link href="/admin/bookings" className="hover:text-blue-600 transition">
          &larr; Back to Bookings
        </Link>
        <span>/</span>
        <span className="font-mono text-slate-900 font-medium">{booking.id}</span>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Header Banner */}
        <div className="p-6 sm:p-8 bg-slate-50/60 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-slate-400">{booking.id}</span>
              <span className="text-xs px-2.5 py-0.5 rounded-full border font-semibold bg-amber-50 text-amber-700 border-amber-200">
                {status}
              </span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mt-2">{booking.resourceTitle}</h1>
            <p className="text-xs text-slate-500 mt-0.5">Asset Tag: {booking.assetTag} • {booking.location}</p>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setStatus('Confirmed');
                alert(`Booking ${booking.id} approved!`);
              }}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-sm transition cursor-pointer"
            >
              Approve Request
            </button>
            <button
              onClick={() => {
                setStatus('Rejected');
                alert(`Booking ${booking.id} declined.`);
              }}
              className="px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold transition cursor-pointer"
            >
              Decline
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
            {/* Borrower Details */}
            <div className="space-y-3 p-4 rounded-xl bg-slate-50/50 border border-slate-100">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Requester Info</h3>
              <div>
                <p className="font-semibold text-slate-900">{booking.userName}</p>
                <p className="text-xs text-slate-500">{booking.userEmail}</p>
              </div>
              <p className="text-xs text-slate-600">ID: <span className="font-mono">{booking.studentId}</span></p>
              <p className="text-xs text-slate-600">Dept: {booking.department}</p>
              <p className="text-xs text-emerald-700 font-medium">Rating: {booking.userReliabilityScore}</p>
            </div>

            {/* Schedule Details */}
            <div className="space-y-3 p-4 rounded-xl bg-slate-50/50 border border-slate-100">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Scheduled Timing</h3>
              <div>
                <p className="font-semibold text-slate-900">📅 {booking.requestedDate}</p>
                <p className="text-xs text-slate-500">⏱ {booking.timeSlot}</p>
              </div>
              <p className="text-xs text-slate-600">Submitted: {booking.createdOn}</p>
              <p className="text-xs text-blue-600 font-medium">Automatic return check-in threshold: 30 mins</p>
            </div>
          </div>

          {/* Stated Purpose */}
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Stated Reservation Purpose</h3>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-sm text-slate-700 leading-relaxed">
              {booking.purpose}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-slate-500">Manual administrative overrides:</span>
            <div className="flex gap-2">
              <button
                onClick={() => setStatus('Active')}
                className="px-3 py-1.5 bg-blue-50 border border-blue-200 text-blue-700 rounded-lg hover:bg-blue-100 transition cursor-pointer"
              >
                Mark as Picked Up / Active
              </button>
              <button
                onClick={() => setStatus('Completed')}
                className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition cursor-pointer"
              >
                Complete & Return
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
