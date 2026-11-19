'use client';

import React from 'react';
import { STANDARD_TIME_OPTIONS } from '@/lib/constants';
import { ClockIcon } from '@/components/ui/icons';

interface TimeSlotSelectorProps {
  startTime: string;
  endTime: string;
  onStartTimeChange: (time: string) => void;
  onEndTimeChange: (time: string) => void;
  disabled?: boolean;
}

export default function TimeSlotSelector({
  startTime,
  endTime,
  onStartTimeChange,
  onEndTimeChange,
  disabled = false,
}: TimeSlotSelectorProps) {
  const isRangeValid = startTime && endTime && startTime < endTime;

  const presets = [
    { label: 'Morning (09:00 - 12:00)', start: '09:00', end: '12:00' },
    { label: 'Afternoon (13:00 - 16:00)', start: '13:00', end: '16:00' },
    { label: 'Late Shift (15:00 - 18:00)', start: '15:00', end: '18:00' },
    { label: 'Full Day (09:00 - 17:00)', start: '09:00', end: '17:00' },
  ];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Start Time */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
            Start Time *
          </label>
          <div className="relative">
            <select
              value={startTime}
              disabled={disabled}
              onChange={(e) => onStartTimeChange(e.target.value)}
              className="w-full px-3.5 py-2.5 pl-10 border border-slate-300 rounded-xl text-sm font-semibold text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 disabled:bg-slate-100"
            >
              <option value="">-- Choose Start --</option>
              {STANDARD_TIME_OPTIONS.slice(0, -1).map((time) => (
                <option key={time} value={time}>
                  {time}
                </option>
              ))}
            </select>
            <div className="absolute left-3.5 top-3 text-slate-400 pointer-events-none">
              <ClockIcon size={16} />
            </div>
          </div>
        </div>

        {/* End Time */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
            End Time *
          </label>
          <div className="relative">
            <select
              value={endTime}
              disabled={disabled}
              onChange={(e) => onEndTimeChange(e.target.value)}
              className="w-full px-3.5 py-2.5 pl-10 border border-slate-300 rounded-xl text-sm font-semibold text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 disabled:bg-slate-100"
            >
              <option value="">-- Choose End --</option>
              {STANDARD_TIME_OPTIONS.slice(1).map((time) => (
                <option key={time} value={time}>
                  {time}
                </option>
              ))}
            </select>
            <div className="absolute left-3.5 top-3 text-slate-400 pointer-events-none">
              <ClockIcon size={16} />
            </div>
          </div>
        </div>
      </div>

      {/* Preset Pill Buttons */}
      <div className="flex flex-wrap items-center gap-1.5 pt-1">
        <span className="text-[11px] font-medium text-slate-400 mr-1">Quick Slots:</span>
        {presets.map((p) => {
          const isSelected = startTime === p.start && endTime === p.end;
          return (
            <button
              key={p.label}
              type="button"
              disabled={disabled}
              onClick={() => {
                onStartTimeChange(p.start);
                onEndTimeChange(p.end);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
                isSelected
                  ? 'bg-blue-600 text-white shadow-2xs font-semibold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      {!isRangeValid && startTime && endTime && (
        <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 p-2 rounded-lg">
          Invalid range: End time must be later than start time.
        </p>
      )}
    </div>
  );
}
