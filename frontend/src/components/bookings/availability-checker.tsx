'use client';

import React, { useState } from 'react';

export interface TimeSlotItem {
  id: string;
  time: string;
  status: 'available' | 'booked' | 'maintenance';
}

interface AvailabilityCheckerProps {
  slots?: TimeSlotItem[];
  selectedSlot?: string;
  onSlotSelect?: (slotId: string) => void;
}

const defaultSlots: TimeSlotItem[] = [
  { id: 'slot-1', time: '08:00 AM - 10:00 AM', status: 'available' },
  { id: 'slot-2', time: '10:00 AM - 12:00 PM', status: 'booked' },
  { id: 'slot-3', time: '12:00 PM - 02:00 PM', status: 'available' },
  { id: 'slot-4', time: '02:00 PM - 04:00 PM', status: 'available' },
  { id: 'slot-5', time: '04:00 PM - 06:00 PM', status: 'maintenance' },
  { id: 'slot-6', time: '06:00 PM - 08:00 PM', status: 'available' },
];

export default function AvailabilityChecker({
  slots = defaultSlots,
  selectedSlot,
  onSlotSelect,
}: AvailabilityCheckerProps) {
  const [activeSlot, setActiveSlot] = useState(selectedSlot || '');

  const handleSelect = (slot: TimeSlotItem) => {
    if (slot.status !== 'available') return;
    setActiveSlot(slot.id);
    if (onSlotSelect) onSlotSelect(slot.id);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span className="font-semibold text-slate-700">Available Daily Time Slots</span>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-emerald-500 inline-block" /> Free
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-slate-300 inline-block" /> Booked
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-amber-400 inline-block" /> In Repair
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {slots.map((slot) => {
          const isSelected = activeSlot === slot.id;
          const isAvailable = slot.status === 'available';

          return (
            <button
              key={slot.id}
              type="button"
              disabled={!isAvailable}
              onClick={() => handleSelect(slot)}
              className={`p-3 rounded-xl border text-left text-xs font-medium transition cursor-pointer flex items-center justify-between ${
                isSelected
                  ? 'bg-blue-50 border-blue-600 text-blue-700 font-semibold ring-1 ring-blue-500'
                  : isAvailable
                  ? 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  : slot.status === 'booked'
                  ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed opacity-60'
                  : 'bg-amber-50/50 border-amber-200 text-amber-700 cursor-not-allowed opacity-75'
              }`}
            >
              <span>⏱ {slot.time}</span>
              <span className="capitalize text-[10px] font-bold">
                {isSelected ? '✓ Selected' : slot.status}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

