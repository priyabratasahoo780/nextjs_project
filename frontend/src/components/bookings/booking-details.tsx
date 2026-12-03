'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Booking } from '@/types/booking';
import BookingStatusBadge from './booking-status';
import BookingTimeline from './booking-timeline';
import CancelBookingDialog from './cancel-booking-dialog';
import QRCodeBadge from '@/components/issue-return/qr-code-badge';
import { CalendarIcon, ClockIcon, MapPinIcon } from '@/components/ui/icons';

interface BookingDetailsProps {
  booking: Booking;
  onCancelBooking: (bookingId: string) => void;
}

export default function BookingDetails({
  booking,
  onCancelBooking,
}: BookingDetailsProps) {
  const [showCancelDialog, setShowCancelDialog] = useState(false);

  // Cancellation is allowed for Pending or Approved reservations
  const isCancellable =
    (booking.status === 'Pending' || booking.status === 'Approved') && !booking.issuedAt;

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
      {/* Header Ticket Section */}
      <div className="p-6 sm:p-8 bg-slate-50/70 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">
              {booking.bookingReference}
            </span>
            <BookingStatusBadge status={booking.status} size="md" />
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-2">
            {booking.resourceName}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Category: <strong className="text-slate-700">{booking.category}</strong>
          </p>
        </div>

        {/* Check-In QR Pass & Verification Badge */}
        <div className="flex items-center gap-4 shrink-0">
          <div className="p-3.5 bg-white rounded-2xl border border-slate-200 shadow-2xs text-left sm:text-right">
            <span className="text-[10px] text-slate-400 block uppercase tracking-wider font-bold">
              Campus Verification Code
            </span>
            <span className="font-mono text-lg font-black text-blue-600 tracking-wider block mt-0.5">
              {booking.bookingReference}
            </span>
            <span className="text-[10px] text-emerald-600 font-semibold block mt-0.5">
              Scan QR at equipment checkout
            </span>
          </div>
          <QRCodeBadge
            reference={booking.bookingReference}
            size={84}
            showText={false}
            label="Booking QR"
          />
        </div>
      </div>

      {/* Main Body */}
      <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Reservation Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                Scheduled Slot
              </span>
              <div className="flex items-center gap-1.5 font-bold text-slate-900 text-sm mt-1">
                <CalendarIcon size={14} className="text-blue-500" />
                <span>{booking.date}</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-600 font-medium pt-1">
                <ClockIcon size={13} className="text-slate-400" />
                <span>{booking.startTime} - {booking.endTime}</span>
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                Pickup Facility & Units
              </span>
              <div className="flex items-center gap-1.5 font-bold text-slate-900 text-sm mt-1">
                <MapPinIcon size={14} className="text-blue-500" />
                <span>{booking.location}</span>
              </div>
              <p className="text-slate-600 font-medium pt-1">
                Quantity: <strong className="text-slate-900 font-bold">{booking.quantity} Unit(s)</strong>
              </p>
            </div>
          </div>

          {/* User Custodian Details */}
          <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200/80 space-y-2 text-xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
              Authorized Custodian
            </span>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <p className="font-extrabold text-slate-900 text-sm">{booking.userName}</p>
                <p className="text-slate-500 text-xs">{booking.userEmail}</p>
              </div>
              <div className="text-left sm:text-right">
                <span className="px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 font-semibold text-xs border border-blue-200">
                  {booking.department}
                </span>
              </div>
            </div>
          </div>

          {/* Stated Purpose & Notes */}
          <div className="space-y-3">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Project Purpose / Justification
              </h4>
              <p className="p-3 bg-slate-50 rounded-xl border border-slate-200/70 text-slate-800 text-xs font-medium leading-relaxed">
                {booking.purpose}
              </p>
            </div>

            {booking.notes && (
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Requester Notes
                </h4>
                <p className="p-3 bg-slate-50 rounded-xl border border-slate-200/70 text-slate-600 text-xs leading-relaxed">
                  {booking.notes}
                </p>
              </div>
            )}

            {booking.adminNotes && (
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-1">
                  Supervisor Decision Notes
                </h4>
                <p className="p-3 bg-blue-50 rounded-xl border border-blue-200 text-blue-900 text-xs font-medium leading-relaxed">
                  {booking.adminNotes}
                </p>
              </div>
            )}
          </div>

          {/* Action Row */}
          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <Link
              href={`/resources/${booking.resourceId}`}
              className="text-xs font-bold text-slate-600 hover:text-blue-600 transition"
            >
              &larr; View Resource Specs in Catalog
            </Link>

            {isCancellable && (
              <button
                type="button"
                onClick={() => setShowCancelDialog(true)}
                className="px-4 py-2 border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold rounded-xl transition cursor-pointer"
              >
                Cancel Reservation
              </button>
            )}
          </div>
        </div>

        {/* Right Column: Timeline & Policies */}
        <div className="lg:col-span-1 border-t lg:border-t-0 lg:border-l border-slate-200/80 pt-6 lg:pt-0 lg:pl-8 space-y-6">
          <BookingTimeline booking={booking} />

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 text-[11px] text-slate-500 space-y-1.5">
            <p className="font-bold text-slate-800">Check-in Guidelines:</p>
            <p>1. Present your student/faculty ID along with reference code {booking.bookingReference}.</p>
            <p>2. Inspect lenses, cables, and battery levels before leaving the desk.</p>
            <p>3. Return equipment promptly before {booking.endTime} to avoid overdue holds.</p>
          </div>
        </div>
      </div>

      {/* Cancellation Dialog */}
      <CancelBookingDialog
        booking={booking}
        isOpen={showCancelDialog}
        onClose={() => setShowCancelDialog(false)}
        onConfirm={() => onCancelBooking(booking.id)}
      />
    </div>
  );
}
