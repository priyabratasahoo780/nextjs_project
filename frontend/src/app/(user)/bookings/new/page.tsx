'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import BookingForm from '@/components/bookings/booking-form';
import BookingConfirmation from '@/components/bookings/booking-confirmation';
import { Booking } from '@/types/booking';

function NewBookingContent() {
  const searchParams = useSearchParams();
  const preselectedResourceId = searchParams.get('resourceId') || '';
  const preselectedDate = searchParams.get('date') || '';

  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  return (
    <div className="space-y-6">
      {/* 1. Navigation Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-semibold text-[#737995]">
        <Link href="/bookings" className="hover:text-[#6338E8] transition flex items-center gap-1.5">
          <span>&larr;</span>
          <span>My Reservations</span>
        </Link>
        <span>/</span>
        <span className="text-[#171B35] font-bold">Create Booking</span>
      </div>

      {confirmedBooking ? (
        <BookingConfirmation booking={confirmedBooking} />
      ) : (
        <div className="space-y-6">
          {/* Page Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-[#EDE9FE] text-[#6338E8] text-[11px] font-bold uppercase tracking-wider mb-2">
                Resource Booking
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#171B35] tracking-tight">
                Schedule Equipment or Space
              </h1>
              <p className="text-xs sm:text-sm text-[#737995] font-normal mt-1">
                Pick a campus asset, choose your date and time window, and submit your reservation request.
              </p>
            </div>
            <Link
              href="/availability"
              className="self-start md:self-auto px-4 py-2 border border-[#E7E5F8] hover:border-[#6338E8]/50 bg-white/85 backdrop-blur-md rounded-xl text-xs font-semibold text-[#171B35] hover:text-[#6338E8] transition shadow-2xs shrink-0"
            >
              View Live Slot Matrix &rarr;
            </Link>
          </div>

          {/* Main Frosted Glassmorphic Form Container */}
          <div className="bg-white/75 backdrop-blur-xl rounded-3xl border border-[#E6E2FA] p-5 sm:p-7 shadow-[0_18px_45px_rgba(99,56,232,0.08)] space-y-6">
            <BookingForm
              initialResourceId={preselectedResourceId}
              initialDate={preselectedDate}
              onSuccess={(booking) => setConfirmedBooking(booking)}
              onCancel={() => window.history.back()}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default function NewBookingPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-slate-400 text-sm">Loading booking wizard...</div>}>
      <NewBookingContent />
    </Suspense>
  );
}
