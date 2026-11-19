'use client';

import React from 'react';
import { CalendarIcon } from '@/components/ui/icons';

interface BookingDatePickerProps {
  value: string;
  onChange: (date: string) => void;
  disabled?: boolean;
  minDate?: string;
  label?: string;
}

export default function BookingDatePicker({
  value,
  onChange,
  disabled = false,
  minDate,
  label = 'Booking Date *',
}: BookingDatePickerProps) {
  const todayStr = new Date().toISOString().split('T')[0];
  const effectiveMin = minDate || todayStr;

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
        {label}
      </label>
      <div className="relative">
        <input
          type="date"
          min={effectiveMin}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-3.5 py-2.5 pl-10 border border-slate-300 rounded-xl text-sm font-semibold text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 disabled:bg-slate-100 disabled:cursor-not-allowed"
        />
        <div className="absolute left-3.5 top-3 text-slate-400 pointer-events-none">
          <CalendarIcon size={16} />
        </div>
      </div>
      <p className="text-[11px] text-slate-400">
        Past dates are disabled to prevent scheduling invalid reservations.
      </p>
    </div>
  );
}
