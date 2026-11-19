'use client';

import React from 'react';
import { AvailabilityResult } from '@/types/booking';

interface AvailabilityStatusProps {
  result: AvailabilityResult | null;
  requestedQuantity: number;
  isLoading?: boolean;
}

export default function AvailabilityStatus({
  result,
  requestedQuantity,
  isLoading = false,
}: AvailabilityStatusProps) {
  if (isLoading) {
    return (
      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 animate-pulse text-xs text-slate-500">
        Checking live inventory contention...
      </div>
    );
  }

  if (!result) {
    return (
      <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200/80 text-xs text-slate-500 text-center">
        Select a resource, date, and time window above to evaluate real-time availability.
      </div>
    );
  }

  const { isAvailable, remainingQuantity, totalQuantity, maxConcurrentBooked, reason } = result;

  return (
    <div
      className={`p-4 rounded-2xl border transition-all ${
        isAvailable
          ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
          : 'bg-rose-50/70 border-rose-200 text-rose-950'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`w-3 h-3 rounded-full shrink-0 ${
              isAvailable ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'
            }`}
          />
          <h4 className="font-bold text-sm">
            {isAvailable ? 'Inventory Available for Requested Window' : 'Time Contention Conflict'}
          </h4>
        </div>

        <span
          className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded-full border ${
            isAvailable
              ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
              : 'bg-rose-100 text-rose-800 border-rose-300'
          }`}
        >
          {remainingQuantity} of {totalQuantity} Units Free
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-black/10 text-xs text-center">
        <div className="bg-white/80 p-2 rounded-xl">
          <span className="text-[10px] text-slate-500 block uppercase font-medium">Requested</span>
          <span className="font-extrabold text-slate-900">{requestedQuantity} Unit(s)</span>
        </div>
        <div className="bg-white/80 p-2 rounded-xl">
          <span className="text-[10px] text-slate-500 block uppercase font-medium">Peak Booked</span>
          <span className="font-extrabold text-amber-600">{maxConcurrentBooked} Unit(s)</span>
        </div>
        <div className="bg-white/80 p-2 rounded-xl">
          <span className="text-[10px] text-slate-500 block uppercase font-medium">Remaining</span>
          <span className={`font-extrabold ${remainingQuantity > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
            {remainingQuantity} Unit(s)
          </span>
        </div>
      </div>

      {reason && (
        <p className="mt-2.5 text-xs font-medium text-rose-700 bg-white/70 p-2 rounded-lg border border-rose-200/60">
          {reason}
        </p>
      )}
    </div>
  );
}
