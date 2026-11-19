'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { bookingStore } from '@/store/booking-store';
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

  useEffect(() => {
    const unsubscribe = bookingStore.subscribe(() => {
      setBooking(bookingStore.getById(bookingId));
    });
    return () => unsubscribe();
  }, [bookingId]);

  if (!booking) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200/90 p-12 text-center max-w-lg mx-auto shadow-2xs">
        <h2 className="text-lg font-extrabold text-slate-900">Reservation Not Found</h2>
        <p className="text-xs text-slate-500 mt-1 leading-relaxed">
          No reservation matching code or identifier &quot;{bookingId}&quot; exists in our system.
        </p>
        <Link
          href="/bookings"
          className="mt-4 inline-block px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs"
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
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
        <Link href="/bookings" className="hover:text-blue-600 transition">
          &larr; My Reservations
        </Link>
        <span>/</span>
        <span className="font-mono text-slate-900 font-bold">{booking.bookingReference}</span>
      </div>

      <BookingDetails booking={booking} onCancelBooking={handleCancelBooking} />
    </div>
  );
}
