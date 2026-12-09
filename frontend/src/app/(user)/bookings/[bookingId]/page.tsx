'use client';

import React, { useState, useEffect, use, useCallback } from 'react';
import Link from 'next/link';
import { bookingStore, fetchBookingByIdFromApi, fetchBookingsFromApi } from '@/store/booking-store';
import { Booking } from '@/types/booking';
import BookingDetails from '@/components/bookings/booking-details';

export default function BookingDetailPage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  const resolvedParams = use(params);
  const bookingId = resolvedParams.bookingId;

  const [booking, setBooking] = useState<Booking | undefined>(() =>
    bookingStore.getById(bookingId)
  );
  const [isSyncing, setIsSyncing] = useState(false);

  const refreshLatest = useCallback(async () => {
    setIsSyncing(true);
    await Promise.all([fetchBookingByIdFromApi(bookingId), fetchBookingsFromApi(true)]);
    const fresh = bookingStore.getById(bookingId);
    if (fresh) setBooking(fresh);
    setIsSyncing(false);
  }, [bookingId]);

  useEffect(() => {
    const unsubscribe = bookingStore.subscribe(() => {
      setBooking(bookingStore.getById(bookingId));
    });

    refreshLatest();

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        refreshLatest();
      }
    };
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    const pollInterval = setInterval(() => {
      fetchBookingByIdFromApi(bookingId);
    }, 6000);

    return () => {
      unsubscribe();
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      clearInterval(pollInterval);
    };
  }, [bookingId, refreshLatest]);

  if (!booking) {
    return (
      <div className="bg-white/85 backdrop-blur-md rounded-3xl border border-[#E7E5F8] p-12 text-center max-w-lg mx-auto shadow-sm">
        <h2 className="text-lg font-bold text-[#171B35]">Reservation Not Found</h2>
        <p className="text-xs text-[#737995] mt-1 leading-relaxed">
          No reservation matching code or identifier &quot;{bookingId}&quot; exists in your campus account.
        </p>
        <Link
          href="/bookings"
          className="mt-4 inline-block px-5 py-2.5 bg-gradient-to-r from-[#5B32E8] to-[#7C4DFF] text-white rounded-xl text-xs font-semibold shadow-sm"
        >
          &larr; Back to Reservations History
        </Link>
      </div>
    );
  }

  const handleCancelBooking = (id: string) => {
    bookingStore.cancelBooking(id);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5 pb-10">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#737995]">
          <Link href="/bookings" className="hover:text-[#6338E8] transition">
            &larr; My Reservations
          </Link>
          <span>/</span>
          <span className="font-mono text-[#171B35] font-bold">{booking.bookingReference}</span>
        </div>

        <button
          type="button"
          onClick={refreshLatest}
          disabled={isSyncing}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-[#E7E5F8] hover:border-[#6338E8]/50 text-[11px] font-semibold text-[#5A607F] hover:text-[#6338E8] transition cursor-pointer shadow-2xs"
        >
          <svg
            className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-[#6338E8]' : ''}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2.2"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <span>{isSyncing ? 'Syncing Status...' : 'Refresh Status'}</span>
        </button>
      </div>

      <BookingDetails booking={booking} onCancelBooking={handleCancelBooking} />
    </div>
  );
}
