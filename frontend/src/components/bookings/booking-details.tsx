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
    <div className="bg-white/85 backdrop-blur-xl rounded-3xl border border-[#E2DCFD] shadow-[0_18px_45px_rgba(99,56,232,0.08)] overflow-hidden">
      {/* Header Ticket Banner */}
      <div className="p-6 sm:p-8 bg-gradient-to-r from-[#F6F3FF] via-white to-[#EDE9FE]/70 border-b border-[#EAE7FA] flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-bold text-[#6338E8] bg-white px-2.5 py-1 rounded-lg border border-[#DDD6FE] shadow-2xs">
              {booking.bookingReference}
            </span>
            <BookingStatusBadge status={booking.status} size="md" />
          </div>
          <h1 className="text-2xl sm:text-[28px] font-bold text-[#171B35] tracking-tight leading-tight">
            {booking.resourceName}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A607F]">
            <span className="px-2.5 py-0.5 rounded-full bg-[#EDE9FE] text-[#6338E8] font-semibold">
              {booking.category}
            </span>
            {booking.universityName && (
              <span className="text-[#737995] font-medium">&bull; {booking.universityName}</span>
            )}
          </div>
        </div>

        {/* Digital Verification Pass & QR Code */}
        <div className="flex items-center gap-4 shrink-0 bg-white/90 backdrop-blur-md p-3.5 rounded-2xl border border-[#DDD6FE] shadow-xs">
          <div className="text-left sm:text-right">
            <span className="text-[10px] text-[#737995] block uppercase tracking-wider font-bold">
              Campus Verification Pass
            </span>
            <span className="font-mono text-base sm:text-lg font-bold text-[#5B32E8] tracking-wider block mt-0.5">
              {booking.bookingReference}
            </span>
            <span
              className={`text-[10px] font-semibold block mt-0.5 ${
                booking.status === 'Completed'
                  ? 'text-emerald-600'
                  : booking.issuedAt
                  ? 'text-[#6338E8]'
                  : booking.status === 'Approved'
                  ? 'text-emerald-600'
                  : booking.status === 'Rejected' || booking.status === 'Cancelled'
                  ? 'text-rose-600'
                  : 'text-amber-600'
              }`}
            >
              {booking.status === 'Completed'
                ? `Returned (${booking.returnedCondition || 'Good'}) — Case Closed`
                : booking.issuedAt
                ? `Dispatched — Return by ${booking.expectedReturnDate || booking.date}`
                : booking.status === 'Approved'
                ? 'Cleared — Show QR at desk pickup'
                : booking.status === 'Rejected'
                ? 'Request Declined'
                : booking.status === 'Cancelled'
                ? 'Reservation Cancelled'
                : 'Awaiting Supervisor Approval'}
            </span>
          </div>
          <div className="p-1.5 rounded-xl bg-white border border-[#EAE7FA] shrink-0">
            <QRCodeBadge
              reference={booking.bookingReference}
              size={78}
              showText={false}
              label="Booking QR"
            />
          </div>
        </div>
      </div>

      {/* Main Body */}
      <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-7">
        {/* Left Column: Details */}
        <div className="lg:col-span-7 space-y-5">
          {/* Supervisor Decision Highlight Banner (Shown prominently when Approved or Rejected) */}
          {(booking.status === 'Approved' || booking.status === 'Rejected') && (
            <div
              className={`p-4 rounded-2xl border flex items-start gap-3 text-xs ${
                booking.status === 'Approved'
                  ? 'bg-emerald-50/90 border-emerald-200 text-emerald-900'
                  : 'bg-rose-50/90 border-rose-200 text-rose-900'
              }`}
            >
              <div
                className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${
                  booking.status === 'Approved'
                    ? 'bg-emerald-500 text-white'
                    : 'bg-rose-500 text-white'
                }`}
              >
                {booking.status === 'Approved' ? (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                )}
              </div>
              <div className="space-y-0.5">
                <p className="font-bold text-xs">
                  {booking.status === 'Approved'
                    ? 'Approved by Campus Administrator'
                    : 'Declined by Campus Administrator'}
                </p>
                <p className="text-[11px] opacity-90 leading-relaxed">
                  {booking.adminNotes ||
                    (booking.status === 'Approved'
                      ? 'Your reservation pass is active. Present your QR code at the facility desk for pickup.'
                      : 'Please review campus availability or choose another slot.')}
                </p>
              </div>
            </div>
          )}

          {/* Reservation Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4.5 bg-[#FAF9FF] rounded-2xl border border-[#EAE7FA] space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#6338E8] block">
                Scheduled Slot
              </span>
              <div className="flex items-center gap-2 font-bold text-[#171B35] text-sm pt-0.5 tabular-nums">
                <CalendarIcon size={15} className="text-[#6338E8] shrink-0" />
                <span>{booking.date}</span>
              </div>
              <div className="flex items-center gap-2 text-[#5A607F] font-medium tabular-nums">
                <ClockIcon size={14} className="text-[#8B93B0] shrink-0" />
                <span>{booking.startTime} &ndash; {booking.endTime}</span>
              </div>
            </div>

            <div className="p-4.5 bg-[#FAF9FF] rounded-2xl border border-[#EAE7FA] space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#6338E8] block">
                Pickup Facility &amp; Units
              </span>
              <div className="flex items-center gap-2 font-bold text-[#171B35] text-sm pt-0.5">
                <MapPinIcon size={15} className="text-[#6338E8] shrink-0" />
                <span className="truncate">{booking.location}</span>
              </div>
              <p className="text-[#5A607F] font-medium tabular-nums">
                Quantity: <strong className="text-[#171B35] font-bold">{booking.quantity} {booking.quantity === 1 ? 'Unit' : 'Units'}</strong>
              </p>
            </div>
          </div>

          {/* Authorized Custodian Glass Tile */}
          <div className="p-4.5 bg-[#FAF9FF] rounded-2xl border border-[#EAE7FA] space-y-2 text-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#6338E8] block">
              Authorized Custodian
            </span>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-full bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center font-bold text-xs shrink-0">
                  {booking.userName ? booking.userName.charAt(0).toUpperCase() : 'U'}
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-[#171B35] text-sm truncate">{booking.userName}</p>
                  <p className="text-[#737995] text-xs truncate">{booking.userEmail}</p>
                </div>
              </div>
              {booking.department && (
                <span className="px-3 py-1 rounded-full bg-[#EDE9FE] text-[#5B32E8] font-semibold text-[11px] capitalize self-start sm:self-center shrink-0">
                  {booking.department}
                </span>
              )}
            </div>
          </div>

          {/* Stated Purpose & Notes */}
          <div className="space-y-3">
            <div className="p-4 bg-[#FAF9FF] rounded-2xl border border-[#EAE7FA]">
              <h4 className="text-[10px] font-bold uppercase tracking-wider text-[#737995] mb-1.5">
                Project Purpose / Justification
              </h4>
              <p className="text-[#171B35] text-xs sm:text-sm font-medium leading-relaxed">
                {booking.purpose}
              </p>
            </div>

            {booking.notes && (
              <div className="p-4 bg-[#FAF9FF] rounded-2xl border border-[#EAE7FA]">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-[#737995] mb-1.5">
                  Requester Notes
                </h4>
                <p className="text-[#5A607F] text-xs leading-relaxed">
                  {booking.notes}
                </p>
              </div>
            )}
          </div>

          {/* Action Row */}
          <div className="pt-4 border-t border-[#EAE7FA] flex flex-wrap items-center justify-between gap-3">
            <Link
              href={`/resources/${booking.resourceId}`}
              className="text-xs font-semibold text-[#6338E8] hover:underline transition inline-flex items-center gap-1"
            >
              <span>&larr; View Resource Specs in Catalog</span>
            </Link>

            {isCancellable && (
              <button
                type="button"
                onClick={() => setShowCancelDialog(true)}
                className="px-4 py-2 border border-rose-200 bg-white text-rose-600 hover:bg-rose-50 text-xs font-semibold rounded-xl transition cursor-pointer"
              >
                Cancel Reservation
              </button>
            )}
          </div>
        </div>

        {/* Right Column: Timeline & Guidelines */}
        <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-[#EAE7FA] pt-6 lg:pt-0 lg:pl-7 space-y-5">
          <div className="p-5 bg-[#FAF9FF] rounded-2xl border border-[#EAE7FA]">
            <BookingTimeline booking={booking} />
          </div>

          <div className="p-4.5 bg-gradient-to-br from-[#F6F3FF] to-white rounded-2xl border border-[#E7E5F8] text-xs text-[#5A607F] space-y-2">
            <div className="flex items-center gap-2 font-bold text-[#171B35]">
              <svg className="w-4 h-4 text-[#6338E8] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
              <span>Check-in Guidelines</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              1. Present your campus ID along with verification code <strong className="text-[#171B35] font-mono">{booking.bookingReference}</strong>.
            </p>
            <p className="text-[11px] leading-relaxed">
              2. Verify equipment condition and included accessories at the desk prior to checkout.
            </p>
            <p className="text-[11px] leading-relaxed">
              3. Return equipment promptly before <strong className="text-[#171B35]">{booking.endTime}</strong> to avoid overdue holds.
            </p>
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
