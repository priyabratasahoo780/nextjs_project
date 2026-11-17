'use client';

import React from 'react';
import Link from 'next/link';
import { Booking } from '../../types/booking';
import BookingStatusBadge from './booking-status';
import { CalendarIcon, ClockIcon, MapPinIcon } from '../ui/icons';

interface BookingCardProps {
  booking: Booking;
  onCancel?: (id: string) => void;
  isAdmin?: boolean;
}

export default function BookingCard({ booking, onCancel, isAdmin }: BookingCardProps) {
  const canCancel = booking.status === 'Pending' || booking.status === 'Approved';

  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:border-slate-300 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="space-y-1.5 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-mono text-xs font-semibold text-slate-500">
            {booking.bookingReference || booking.id}
          </span>
          <BookingStatusBadge status={booking.status} />
          <span className="text-xs text-slate-400">• {booking.category}</span>
          {booking.quantity > 1 && (
            <span className="text-[11px] font-semibold bg-blue-50 text-blue-700 px-2 py-0.5 rounded">
              Qty: {booking.quantity}
            </span>
          )}
        </div>

        <h3 className="font-semibold text-slate-900 text-base">
          {booking.resourceName}
        </h3>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
          <span className="flex items-center gap-1.5">
            <CalendarIcon size={13} className="text-slate-400" />
            <span>{booking.date}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <ClockIcon size={13} className="text-slate-400" />
            <span>{booking.startTime} - {booking.endTime}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <MapPinIcon size={13} className="text-slate-400" />
            <span>{booking.location}</span>
          </span>
        </div>

        {booking.adminNotes && (
          <p className="text-xs text-slate-500 italic bg-slate-50 p-2 rounded-lg border border-slate-100 mt-2">
            <strong>Admin Note:</strong> {booking.adminNotes}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
        <Link
          href={isAdmin ? `/admin/bookings/${booking.id}` : `/bookings/${booking.id}`}
          className="px-3.5 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-lg transition"
        >
          View Details
        </Link>

        {canCancel && onCancel && (
          <button
            onClick={() => onCancel(booking.id)}
            className="px-3.5 py-2 border border-red-200 text-red-600 hover:bg-red-50 text-xs font-medium rounded-lg transition cursor-pointer"
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}
