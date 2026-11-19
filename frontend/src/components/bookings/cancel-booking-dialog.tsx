'use client';

import React from 'react';
import { Booking } from '@/types/booking';

interface CancelBookingDialogProps {
  booking: Booking;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function CancelBookingDialog({
  booking,
  isOpen,
  onClose,
  onConfirm,
}: CancelBookingDialogProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in zoom-in-95 duration-150">
        <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center text-xl font-bold">
          !
        </div>

        <div>
          <h3 className="text-lg font-extrabold text-slate-900">Cancel Reservation?</h3>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Are you sure you want to cancel reservation{' '}
            <strong className="text-slate-800 font-mono">{booking.bookingReference}</strong> for{' '}
            <strong className="text-slate-800">{booking.resourceName}</strong>?
          </p>
        </div>

        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-xs space-y-1">
          <div className="flex justify-between">
            <span className="text-slate-500">Scheduled Date:</span>
            <span className="font-semibold text-slate-800">{booking.date}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Time Window:</span>
            <span className="font-semibold text-slate-800">
              {booking.startTime} - {booking.endTime}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Units Reserved:</span>
            <span className="font-semibold text-slate-800">{booking.quantity} Unit(s)</span>
          </div>
        </div>

        <p className="text-[11px] text-amber-700 bg-amber-50 p-2.5 rounded-lg border border-amber-200 font-medium">
          Note: Once cancelled, your reserved equipment units will immediately be returned to the campus pool for other users.
        </p>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl transition cursor-pointer"
          >
            Keep Reservation
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-xs transition cursor-pointer"
          >
            Yes, Cancel Booking
          </button>
        </div>
      </div>
    </div>
  );
}
