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
          {/* 2. Page Header with Title & Step Progress Wizard (Matching Image 2) */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-lg bg-[#EDE9FE] text-[#6338E8] text-[10px] sm:text-[11px] font-black uppercase tracking-wider mb-1.5">
                RESOURCE BOOKING
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-[#171B35] tracking-tight">
                Schedule Equipment / Resource
              </h1>
              <p className="text-xs sm:text-sm text-[#737995] font-normal mt-1">
                Select an asset from the inventory pool, specify date & time windows, and verify real-time availability before booking.
              </p>
            </div>

            {/* 3-Step Wizard Indicator */}
            <div className="flex items-center gap-3 shrink-0 self-start md:self-center">
              {/* Step 1: Active */}
              <div className="flex flex-col items-center">
                <div className="w-8 h-8 rounded-full bg-[#6338E8] text-white flex items-center justify-center font-bold text-xs shadow-sm shadow-[#6338E8]/30">
                  1
                </div>
                <span className="text-[10px] font-bold text-[#171B35] mt-1">Resource & Time</span>
              </div>

              {/* Connecting line */}
              <div className="w-8 h-0.5 bg-[#E7E8F1] mb-3" />

              {/* Step 2 */}
              <div className="flex flex-col items-center">
                <div className="w-8 h-8 rounded-full border border-[#E7E8F1] text-[#737995] flex items-center justify-center font-semibold text-xs bg-white">
                  2
                </div>
                <span className="text-[10px] font-medium text-[#737995] mt-1">Details</span>
              </div>

              {/* Connecting line */}
              <div className="w-8 h-0.5 bg-[#E7E8F1] mb-3" />

              {/* Step 3 */}
              <div className="flex flex-col items-center">
                <div className="w-8 h-8 rounded-full border border-[#E7E8F1] text-[#737995] flex items-center justify-center font-semibold text-xs bg-white">
                  3
                </div>
                <span className="text-[10px] font-medium text-[#737995] mt-1">Confirm</span>
              </div>
            </div>
          </div>

          {/* 3. Main Form Container Card (Matching Image 2) */}
          <div className="bg-white rounded-3xl border border-[#E7E8F1] p-6 sm:p-8 shadow-2xs space-y-6">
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
