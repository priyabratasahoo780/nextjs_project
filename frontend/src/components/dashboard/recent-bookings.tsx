import React from 'react';
import Link from 'next/link';
import { Booking } from '../../types/booking';
import BookingStatusBadge from '../bookings/booking-status';

interface RecentBookingsProps {
  bookings: Booking[];
  title?: string;
  viewAllHref?: string;
}

export default function RecentBookings({
  bookings,
  title = 'Recent Bookings',
  viewAllHref = '/admin/bookings',
}: RecentBookingsProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="p-5 border-b border-slate-100 flex items-center justify-between">
        <h3 className="font-bold text-slate-900 text-base">{title}</h3>
        <Link
          href={viewAllHref}
          className="text-xs font-semibold text-blue-600 hover:text-blue-700 transition"
        >
          View All &rarr;
        </Link>
      </div>

      <div className="divide-y divide-slate-100">
        {bookings.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-400">No recent bookings</div>
        ) : (
          bookings.slice(0, 5).map((booking) => (
            <div
              key={booking.id}
              className="p-4 hover:bg-slate-50 transition flex items-center justify-between gap-4 text-sm"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-slate-500">
                    {booking.bookingReference || booking.id}
                  </span>
                  <BookingStatusBadge status={booking.status} />
                </div>
                <div className="font-semibold text-slate-900">{booking.resourceName}</div>
                <div className="text-xs text-slate-500">
                  {booking.userName} • {booking.date} ({booking.startTime} - {booking.endTime})
                </div>
              </div>

              <Link
                href={`/admin/bookings/${booking.id}`}
                className="text-xs text-slate-600 hover:text-blue-600 font-medium px-2.5 py-1.5 rounded border border-slate-200 hover:bg-white transition shrink-0"
              >
                Details
              </Link>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
