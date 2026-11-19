'use client';

import React, { useState, useEffect } from 'react';
import { bookingStore } from '@/store/booking-store';
import { TimeSlotAvailability } from '@/types/booking';

interface AvailabilityCheckerProps {
  resourceId?: string;
  date?: string;
  selectedSlot?: string;
  onSlotSelect?: (slot: TimeSlotAvailability) => void;
}

export default function AvailabilityChecker({
  resourceId,
  date,
  selectedSlot,
  onSlotSelect,
}: AvailabilityCheckerProps) {
  const [slots, setSlots] = useState<TimeSlotAvailability[]>([]);
  const [activeSlot, setActiveSlot] = useState(selectedSlot || '');

  useEffect(() => {
    if (resourceId && date) {
      const load = () => {
        const computed = bookingStore.getTimeSlotsAvailability(resourceId, date);
        setSlots(computed);
      };
      load();
      const unsub = bookingStore.subscribe(load);
      return () => unsub();
    }
  }, [resourceId, date]);

  const handleSelect = (slot: TimeSlotAvailability) => {
    if (!slot.isAvailable) return;
    setActiveSlot(slot.slot);
    if (onSlotSelect) onSlotSelect(slot);
  };

  if (!resourceId || !date) {
    return (
      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-500 text-center">
        Select a resource and date to inspect time-slot availability matrix.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span className="font-bold text-slate-700">Time-Slot Availability Matrix</span>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 font-medium">
            <span className="h-2 w-2 rounded-full bg-emerald-500 inline-block" /> Available
          </span>
          <span className="flex items-center gap-1.5 font-medium">
            <span className="h-2 w-2 rounded-full bg-slate-300 inline-block" /> Full / Contention
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
        {slots.map((s) => {
          const isSelected = activeSlot === s.slot;
          const isAvailable = s.isAvailable && s.remainingQuantity > 0;

          return (
            <button
              key={s.slot}
              type="button"
              disabled={!isAvailable}
              onClick={() => handleSelect(s)}
              className={`p-2.5 rounded-xl border text-left transition flex flex-col justify-between h-20 ${
                !isAvailable
                  ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed opacity-60'
                  : isSelected
                  ? 'bg-blue-600 border-blue-600 text-white shadow-xs cursor-pointer'
                  : 'bg-white border-slate-200 text-slate-800 hover:border-blue-400 hover:bg-blue-50/50 cursor-pointer'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span className={`text-[11px] font-bold ${isSelected ? 'text-white' : 'text-slate-900'}`}>
                  {s.startTime}
                </span>
                <span className={`text-[10px] ${isSelected ? 'text-blue-100' : 'text-slate-400'}`}>
                  to {s.endTime}
                </span>
              </div>

              <div className="mt-1">
                <span
                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    isSelected
                      ? 'bg-blue-700 text-white'
                      : isAvailable
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {isAvailable ? `${s.remainingQuantity} Open` : 'Full'}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
