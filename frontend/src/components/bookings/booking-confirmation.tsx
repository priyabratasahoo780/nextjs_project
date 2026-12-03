'use client';

import React from 'react';
import Link from 'next/link';
import { Booking } from '@/types/booking';
import BookingStatusBadge from './booking-status';
import QRCodeBadge from '@/components/issue-return/qr-code-badge';
import { CalendarIcon, ClockIcon, MapPinIcon } from '@/components/ui/icons';

interface BookingConfirmationProps {
  booking: Booking;
  onDone?: () => void;
}

export default function BookingConfirmation({ booking }: BookingConfirmationProps) {
  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-lg text-center max-w-xl mx-auto space-y-6 animate-in fade-in zoom-in-95 duration-200">
      {/* Success Badge */}
      <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-xs">
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </div>

      <div>
        <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
          Booking Request Received
        </span>
        <h2 className="text-2xl font-extrabold text-slate-900 mt-2">Reservation Confirmed!</h2>
        <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto leading-relaxed">
          Your booking reference has been registered with campus facilities. You will receive real-time notifications on approval status.
        </p>
      </div>

      {/* Ticket / Verification Slip Box + QR Pass */}
      <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 text-left space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="space-y-1.5">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Reference Code
              </span>
              <span className="font-mono text-base font-black text-blue-600">
                {booking.bookingReference}
              </span>
            </div>
            <BookingStatusBadge status={booking.status} size="md" />
          </div>

          <div className="self-start sm:self-center">
            <QRCodeBadge
              reference={booking.bookingReference}
              size={96}
              showText={false}
              allowDownload={true}
            />
          </div>
        </div>

        <div>
          <h4 className="font-extrabold text-slate-900 text-base">{booking.resourceName}</h4>
          <span className="text-xs font-semibold text-slate-500">{booking.category}</span>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs pt-1">
          <div>
            <div className="flex items-center gap-1.5 text-slate-500">
              <CalendarIcon size={13} className="text-slate-400" />
              <span>Date:</span>
            </div>
            <p className="font-bold text-slate-900 mt-0.5">{booking.date}</p>
          </div>

          <div>
            <div className="flex items-center gap-1.5 text-slate-500">
              <ClockIcon size={13} className="text-slate-400" />
              <span>Time Window:</span>
            </div>
            <p className="font-bold text-slate-900 mt-0.5">
              {booking.startTime} - {booking.endTime}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-200/60">
          <div className="flex items-center gap-1.5 text-slate-600">
            <MapPinIcon size={12} className="text-slate-400" />
            <span>{booking.location}</span>
          </div>
          <span className="font-bold text-slate-800">Quantity: {booking.quantity} Unit(s)</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        <Link
          href={`/bookings/${booking.id}`}
          className="w-full sm:w-auto px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs transition"
        >
          View Reservation Pass &rarr;
        </Link>
        <Link
          href="/resources"
          className="w-full sm:w-auto px-6 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold transition"
        >
          Browse More Resources
        </Link>
      </div>
    </div>
  );
}
