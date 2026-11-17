import React from 'react';
import Link from 'next/link';
import BookingStatus, { BookingStatusType } from './booking-status';
import { CalendarIcon, ClockIcon, MapPinIcon } from '../ui/icons';

export interface BookingCardData {
  id: string;
  resourceTitle: string;
  category: string;
  location: string;
  date: string;
  timeSlot: string;
  status: BookingStatusType;
}

interface BookingCardProps {
  booking: BookingCardData;
  onCancel?: (id: string) => void;
}

export default function BookingCard({ booking, onCancel }: BookingCardProps) {
  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:border-slate-300 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-semibold text-slate-400">
            {booking.id}
          </span>
          <BookingStatus status={booking.status} />
          <span className="text-xs text-slate-400">• {booking.category}</span>
        </div>

        <h3 className="font-semibold text-slate-900 text-base">
          {booking.resourceTitle}
        </h3>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
          <span className="flex items-center gap-1.5">
            <CalendarIcon size={13} className="text-slate-400" />
            <span>{booking.date}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <ClockIcon size={13} className="text-slate-400" />
            <span>{booking.timeSlot}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <MapPinIcon size={13} className="text-slate-400" />
            <span>{booking.location}</span>
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
        <Link
          href={`/bookings/${booking.id}`}
          className="px-3.5 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-lg transition"
        >
          View Details
        </Link>

        {(booking.status === 'Confirmed' || booking.status === 'Pending') && onCancel && (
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

