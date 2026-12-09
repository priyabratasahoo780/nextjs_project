'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { bookingStore, fetchBookingByIdFromApi, fetchBookingsFromApi } from '@/store/booking-store';
import { fetchIssuesFromApi } from '@/store/issue-return-store';
import { resourceStore } from '@/store/resource-store';
import { Booking } from '@/types/booking';
import { Resource } from '@/types/resource';
import BookingStatusBadge from '@/components/bookings/booking-status';
import BookingTimeline from '@/components/bookings/booking-timeline';
import QRCodeBadge from '@/components/issue-return/qr-code-badge';
import { CalendarIcon, ClockIcon, MapPinIcon } from '@/components/ui/icons';

export default function AdminBookingDetailPage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  const resolvedParams = use(params);
  const bookingId = resolvedParams.bookingId;

  const [booking, setBooking] = useState<Booking | undefined>(() =>
    bookingStore.getById(bookingId)
  );
  const [resource, setResource] = useState<Resource | undefined>(undefined);

  const [decisionModal, setDecisionModal] = useState<'approve' | 'reject' | null>(null);
  const [adminNote, setAdminNote] = useState('');
  const [decisionError, setDecisionError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const unsub = bookingStore.subscribe(() => setBooking(bookingStore.getById(bookingId)));
    fetchBookingByIdFromApi(bookingId);
    fetchBookingsFromApi(true);
    fetchIssuesFromApi();
    return () => unsub();
  }, [bookingId]);

  useEffect(() => {
    if (booking?.resourceId) {
      setResource(resourceStore.getById(booking.resourceId));
    }
  }, [booking?.resourceId]);

  if (!booking) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200/90 p-12 text-center max-w-lg mx-auto shadow-2xs">
        <h2 className="text-lg font-extrabold text-slate-900">Booking Record Not Found</h2>
        <p className="text-xs text-slate-500 mt-1">No booking matches identifier &quot;{bookingId}&quot;.</p>
        <Link
          href="/admin/bookings"
          className="mt-4 inline-block px-5 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-bold shadow-xs"
        >
          &larr; Back to Booking Queue
        </Link>
      </div>
    );
  }

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleConfirmDecision = () => {
    setDecisionError(null);

    if (decisionModal === 'approve') {
      const ok = bookingStore.approveBooking(booking.id, adminNote);
      if (!ok) {
        setDecisionError('Cannot approve reservation: overlapping time window has insufficient remaining stock.');
        return;
      }
      showToast(`Reservation ${booking.bookingReference} approved successfully!`);
    } else if (decisionModal === 'reject') {
      if (!adminNote.trim()) {
        setDecisionError('A rejection reason is required.');
        return;
      }
      bookingStore.rejectBooking(booking.id, adminNote);
      showToast(`Reservation ${booking.bookingReference} has been rejected.`);
    }

    setDecisionModal(null);
    setAdminNote('');
  };

  const isPending = booking.status === 'Pending';
  const isApproved = booking.status === 'Approved';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-2xl shadow-xl border border-slate-700 text-xs font-bold animate-in fade-in duration-200">
          ✓ {toastMessage}
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
          <Link href="/admin/bookings" className="hover:text-blue-600 transition">
            &larr; Bookings Queue
          </Link>
          <span>/</span>
          <span className="font-mono text-slate-900 font-bold">{booking.bookingReference}</span>
        </div>

        {isPending && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setDecisionModal('approve');
                setAdminNote('Approved by supervisor. Cleaned and ready for pickup.');
                setDecisionError(null);
              }}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition cursor-pointer"
            >
              Approve Request
            </button>
            <button
              type="button"
              onClick={() => {
                setDecisionModal('reject');
                setAdminNote('Slot unavailable due to schedule collision.');
                setDecisionError(null);
              }}
              className="px-4 py-2 border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold rounded-xl transition cursor-pointer"
            >
              Reject Request
            </button>
          </div>
        )}

        {isApproved && !booking.issuedAt && (
          <Link
            href="/admin/issue-return"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition"
          >
            Dispatch at Checkout Desk &rarr;
          </Link>
        )}
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
        {/* Banner */}
        <div className="p-6 sm:p-8 bg-slate-50/70 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                {booking.bookingReference}
              </span>
              <BookingStatusBadge status={booking.status} size="md" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 mt-2">
              {booking.resourceName}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Category: <strong className="text-slate-800 font-semibold">{booking.category}</strong>
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="p-3 bg-white rounded-2xl border border-slate-200 shadow-2xs text-left sm:text-right">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Creation Timestamp
              </span>
              <span className="text-xs font-mono font-bold text-slate-800 block mt-0.5">
                {new Date(booking.createdAt).toLocaleString()}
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

        <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Equipment Preview */}
            {resource && (
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 flex items-center gap-4">
                {resource.imageUrl && (
                  <img
                    src={resource.imageUrl}
                    alt={resource.name}
                    className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0 shadow-2xs"
                  />
                )}
                <div>
                  <h4 className="font-extrabold text-slate-900 text-sm leading-snug">{resource.name}</h4>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                    <MapPinIcon size={12} className="text-slate-400" />
                    <span>{resource.location}</span>
                    <span>&bull;</span>
                    <span className="font-bold text-slate-700">
                      Capacity: {resource.availableQuantity} of {resource.totalQuantity} Free
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2 text-xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                Applicant Information
              </span>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="font-extrabold text-slate-900 text-sm">{booking.userName}</p>
                  <p className="text-slate-500">{booking.userEmail}</p>
                </div>
                <div className="text-left sm:text-right">
                  <span className="px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 font-semibold text-xs border border-blue-200">
                    {booking.department}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                  Requested Slot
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

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                  Quantity Required
                </span>
                <p className="text-xl font-extrabold text-slate-900 mt-1">
                  {booking.quantity} Unit(s)
                </p>
                <p className="text-slate-500 text-[11px]">Allocated from campus stock</p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Stated Booking Purpose
                </h4>
                <p className="p-3 bg-slate-50 rounded-xl border border-slate-200/70 text-slate-800 text-xs font-medium leading-relaxed">
                  {booking.purpose}
                </p>
              </div>

              {booking.notes && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Requester Additional Notes
                  </h4>
                  <p className="p-3 bg-slate-50 rounded-xl border border-slate-200/70 text-slate-600 text-xs leading-relaxed">
                    {booking.notes}
                  </p>
                </div>
              )}

              {booking.adminNotes && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-1">
                    Recorded Administrative Notes / Reason
                  </h4>
                  <p className="p-3 bg-blue-50 rounded-xl border border-blue-200 text-blue-900 text-xs font-medium leading-relaxed">
                    {booking.adminNotes}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-1 border-t lg:border-t-0 lg:border-l border-slate-200/80 pt-6 lg:pt-0 lg:pl-8 space-y-6">
            <BookingTimeline booking={booking} />
          </div>
        </div>
      </div>

      {decisionModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in zoom-in-95 duration-150">
            <div>
              <span
                className={`text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                  decisionModal === 'approve'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}
              >
                {decisionModal === 'approve' ? 'Approve Reservation' : 'Decline Request'}
              </span>
              <h3 className="text-lg font-extrabold text-slate-900 mt-1.5">
                {booking.resourceName}
              </h3>
              <p className="text-xs text-slate-500">
                User: {booking.userName} &bull; Date: {booking.date}
              </p>
            </div>

            {decisionError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs font-semibold">
                {decisionError}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                {decisionModal === 'approve' ? 'Administrative Notes (Optional)' : 'Rejection Reason *'}
              </label>
              <textarea
                rows={3}
                required={decisionModal === 'reject'}
                value={adminNote}
                onChange={(e) => setAdminNote(e.target.value)}
                placeholder={
                  decisionModal === 'approve'
                    ? 'e.g. Cleared for checkout at Media desk...'
                    : 'e.g. Schedule contention with planned department demonstration...'
                }
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDecisionModal(null)}
                className="px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDecision}
                className={`px-5 py-2 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer ${
                  decisionModal === 'approve'
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                Confirm {decisionModal === 'approve' ? 'Approval' : 'Rejection'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
