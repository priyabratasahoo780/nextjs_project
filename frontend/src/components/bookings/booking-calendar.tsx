'use client';

import React, { useState } from 'react';

interface CalendarEvent {
  id: string;
  title: string;
  time: string;
  date: string; // YYYY-MM-DD
  status: 'Confirmed' | 'Pending' | 'Active';
}

interface BookingCalendarProps {
  events?: CalendarEvent[];
  onSelectDate?: (date: string) => void;
}

export default function BookingCalendar({
  events = [],
  onSelectDate,
}: BookingCalendarProps) {
  const [selectedDay, setSelectedDay] = useState(17);

  const daysInMonth = Array.from({ length: 30 }, (_, i) => i + 1);
  const weekHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-slate-900 text-sm">November 2026</h3>
        <span className="text-xs text-slate-400">Monthly View</span>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-slate-400 mb-2">
        {weekHeaders.map((w) => (
          <div key={w} className="py-1">
            {w}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 text-xs">
        {daysInMonth.map((day) => {
          const isSelected = selectedDay === day;
          const hasEvent = events.some((e) => e.date.endsWith(String(day).padStart(2, '0')));

          return (
            <button
              key={day}
              type="button"
              onClick={() => {
                setSelectedDay(day);
                if (onSelectDate) onSelectDate(`2026-11-${String(day).padStart(2, '0')}`);
              }}
              className={`h-10 rounded-lg flex flex-col items-center justify-center font-medium transition cursor-pointer relative ${
                isSelected
                  ? 'bg-blue-600 text-white font-bold shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span>{day}</span>
              {hasEvent && (
                <span
                  className={`h-1 w-1 rounded-full ${
                    isSelected ? 'bg-white' : 'bg-blue-500'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

