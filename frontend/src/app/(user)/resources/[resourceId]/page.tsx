'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { resourceStore } from '@/store/resource-store';
import { bookingStore } from '@/store/booking-store';
import { Resource } from '@/types/resource';
import { TimeSlotAvailability } from '@/types/booking';
import ResourceDetails from '@/components/resources/resource-details';
import { CalendarIcon, ClockIcon } from '@/components/ui/icons';

export default function UserResourceDetailPage({
  params,
}: {
  params: Promise<{ resourceId: string }>;
}) {
  const resolvedParams = use(params);
  const resourceId = resolvedParams.resourceId;

  const [resource, setResource] = useState<Resource | undefined>(() =>
    resourceStore.getById(resourceId)
  );

  const [bookingDate, setBookingDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });

  const [selectedSlot, setSelectedSlot] = useState<TimeSlotAvailability | null>(null);
  const [availableSlots, setAvailableSlots] = useState<TimeSlotAvailability[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [purpose, setPurpose] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<{ reference: string; id: string } | null>(
    null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const unsubscribe = resourceStore.subscribe(() => {
      setResource(resourceStore.getById(resourceId));
    });
    return () => unsubscribe();
  }, [resourceId]);

  useEffect(() => {
    if (resourceId && bookingDate) {
      const slots = bookingStore.getTimeSlotsAvailability(resourceId, bookingDate);
      setAvailableSlots(slots);
      setSelectedSlot(null);
    }
  }, [resourceId, bookingDate]);

  if (!resource) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-lg mx-auto">
        <h2 className="text-lg font-bold text-slate-900">Resource Not Found</h2>
        <p className="text-xs text-slate-500 mt-1">
          The requested resource ID does not exist or may have been retired from the catalog.
        </p>
        <Link
          href="/resources"
          className="mt-4 inline-block px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold"
        >
          &larr; Back to Catalog
        </Link>
      </div>
    );
  }

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!selectedSlot) {
      setErrorMsg('Please select an available time slot.');
      return;
    }

    if (!purpose.trim()) {
      setErrorMsg('Please enter a brief booking purpose or project details.');
      return;
    }

    setIsSubmitting(true);

    const result = bookingStore.createBooking({
      resourceId: resource.id,
      date: bookingDate,
      startTime: selectedSlot.startTime,
      endTime: selectedSlot.endTime,
      quantity,
      purpose,
    });

    setIsSubmitting(false);

    if (result.success && result.booking) {
      setConfirmedBooking({
        reference: result.booking.bookingReference,
        id: result.booking.id,
      });
    } else {
      setErrorMsg(result.error || 'Failed to submit booking. Slot may have been reserved.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <Link href="/resources" className="hover:text-blue-600 transition">
          &larr; Resources
        </Link>
        <span>/</span>
        <span className="font-semibold text-slate-800">{resource.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left Column: Details View */}
        <div className="lg:col-span-2">
          <ResourceDetails resource={resource} />
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm sticky top-20 space-y-5">
            <div>
              <h3 className="text-base font-bold text-slate-900">Reserve Resource</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Live availability check against active campus reservations.
              </p>
            </div>

            {confirmedBooking ? (
              <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-3">
                <div className="h-10 w-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto text-lg font-bold">
                  ✓
                </div>
                <div>
                  <h4 className="font-bold text-emerald-900 text-sm">Booking Request Submitted!</h4>
                  <p className="text-xs text-emerald-700 mt-1">
                    Your unique booking reference is:
                  </p>
                  <p className="font-mono text-base font-black text-emerald-800 mt-1">
                    {confirmedBooking.reference}
                  </p>
                </div>
                <p className="text-[11px] text-emerald-600">
                  {resource.requiresApproval
                    ? 'Awaiting supervisor approval. Track updates on your dashboard.'
                    : 'Auto-approved! Present this reference at the equipment desk.'}
                </p>
                <div className="pt-2 flex flex-col gap-2">
                  <Link
                    href={`/bookings/${confirmedBooking.id}`}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-xs"
                  >
                    View Reservation Details
                  </Link>
                  <button
                    onClick={() => {
                      setConfirmedBooking(null);
                      setPurpose('');
                      setSelectedSlot(null);
                    }}
                    className="text-xs text-emerald-800 hover:underline font-medium cursor-pointer"
                  >
                    Book Another Slot
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="space-y-4">
                {errorMsg && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs font-medium text-red-700">
                    {errorMsg}
                  </div>
                )}

                {/* Date Selection */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Select Date *
                  </label>
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                {/* Quantity Selection */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Required Quantity *
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      min={1}
                      max={resource.totalQuantity}
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-24 px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                    <span className="text-xs text-slate-500">
                      Total in lab: <strong>{resource.totalQuantity}</strong>
                    </span>
                  </div>
                </div>

                {/* Slot Availability */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Select Available Time Slot *
                  </label>
                  <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
                    {availableSlots.length === 0 ? (
                      <p className="text-xs text-slate-400 py-3 text-center">No time slots configured</p>
                    ) : (
                      availableSlots.map((s) => {
                        const isSelected = selectedSlot?.slot === s.slot;
                        const hasCapacity = s.remainingQuantity >= quantity;

                        return (
                          <button
                            key={s.slot}
                            type="button"
                            disabled={!hasCapacity}
                            onClick={() => setSelectedSlot(s)}
                            className={`w-full p-2.5 rounded-lg border text-left text-xs transition flex items-center justify-between cursor-pointer ${
                              !hasCapacity
                                ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed opacity-60'
                                : isSelected
                                ? 'bg-blue-50 border-blue-600 text-blue-900 font-semibold shadow-xs'
                                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              <ClockIcon size={13} className={isSelected ? 'text-blue-600' : 'text-slate-400'} />
                              <span>{s.slot}</span>
                            </span>
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                                !hasCapacity
                                  ? 'bg-rose-50 text-rose-600 border border-rose-200'
                                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              }`}
                            >
                              {!hasCapacity ? 'Fully Booked' : `${s.remainingQuantity} Left`}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Purpose of Booking */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Booking Purpose *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value)}
                    placeholder="e.g. Senior capstone project filming / IEEE symposium workshop..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || !selectedSlot}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold text-xs rounded-lg shadow-xs transition cursor-pointer"
                >
                  {isSubmitting ? 'Verifying Availability...' : 'Submit Booking Request'}
                </button>

                <p className="text-[10px] text-center text-slate-400">
                  {resource.requiresApproval
                    ? 'Requires supervisor approval before final dispatch.'
                    : 'Instant confirmation once submitted.'}
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
