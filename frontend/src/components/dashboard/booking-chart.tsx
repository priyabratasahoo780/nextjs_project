'use client';

import React, { useState } from 'react';
import { Booking } from '@/types/booking';

interface BookingChartProps {
  bookings?: Booking[];
  title?: string;
}

export default function BookingChart({
  bookings = [],
  title = 'Booking Activity Trends',
}: BookingChartProps) {
  const [timeframe, setTimeframe] = useState<'daily' | 'weekly' | 'monthly'>('weekly');

  // Compute dynamic weekly distribution from real bookings
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dayBuckets: Record<string, { count: number; hours: number }> = {
    Mon: { count: 0, hours: 0 },
    Tue: { count: 0, hours: 0 },
    Wed: { count: 0, hours: 0 },
    Thu: { count: 0, hours: 0 },
    Fri: { count: 0, hours: 0 },
    Sat: { count: 0, hours: 0 },
    Sun: { count: 0, hours: 0 },
  };

  const hourBuckets: Record<string, { count: number; hours: number }> = {
    '08:00': { count: 0, hours: 0 },
    '10:00': { count: 0, hours: 0 },
    '12:00': { count: 0, hours: 0 },
    '14:00': { count: 0, hours: 0 },
    '16:00': { count: 0, hours: 0 },
    '18:00': { count: 0, hours: 0 },
  };

  const monthBuckets: Record<string, { count: number; hours: number }> = {
    'Week 1': { count: 0, hours: 0 },
    'Week 2': { count: 0, hours: 0 },
    'Week 3': { count: 0, hours: 0 },
    'Week 4': { count: 0, hours: 0 },
  };

  bookings.forEach((b) => {
    if (b.date) {
      const d = new Date(b.date);
      if (!isNaN(d.getTime())) {
        const dayName = dayNames[d.getDay()];
        if (dayBuckets[dayName]) {
          dayBuckets[dayName].count += 1;
          dayBuckets[dayName].hours += 2;
        }

        const dom = d.getDate();
        if (dom <= 7) monthBuckets['Week 1'].count += 1;
        else if (dom <= 14) monthBuckets['Week 2'].count += 1;
        else if (dom <= 21) monthBuckets['Week 3'].count += 1;
        else monthBuckets['Week 4'].count += 1;
      }
    }

    if (b.startTime) {
      const hour = parseInt(b.startTime.split(':')[0], 10);
      if (hour < 10) hourBuckets['08:00'].count += 1;
      else if (hour < 12) hourBuckets['10:00'].count += 1;
      else if (hour < 14) hourBuckets['12:00'].count += 1;
      else if (hour < 16) hourBuckets['14:00'].count += 1;
      else if (hour < 18) hourBuckets['16:00'].count += 1;
      else hourBuckets['18:00'].count += 1;
    }
  });

  const weeklyData = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((label) => ({
    label,
    count: dayBuckets[label].count,
    hours: dayBuckets[label].hours,
  }));

  const dailyData = Object.keys(hourBuckets).map((label) => ({
    label,
    count: hourBuckets[label].count,
    hours: hourBuckets[label].count * 2,
  }));

  const monthlyData = Object.keys(monthBuckets).map((label) => ({
    label,
    count: monthBuckets[label].count,
    hours: monthBuckets[label].count * 3,
  }));

  const currentData =
    timeframe === 'daily' ? dailyData : timeframe === 'weekly' ? weeklyData : monthlyData;

  const totalInView = currentData.reduce((acc, curr) => acc + curr.count, 0);
  const maxVal = Math.max(...currentData.map((d) => d.count), 5);

  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col justify-between space-y-4">
      {/* Header & View Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h3 className="font-extrabold text-slate-900 text-base">{title}</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time equipment reservation velocity and slot utilization
          </p>
        </div>

        <div className="bg-slate-100 p-1 rounded-xl flex items-center gap-1 self-start sm:self-auto">
          {(['daily', 'weekly', 'monthly'] as const).map((tf) => (
            <button
              key={tf}
              type="button"
              onClick={() => setTimeframe(tf)}
              className={`px-3 py-1 rounded-lg text-xs font-bold capitalize transition cursor-pointer ${
                timeframe === tf
                  ? 'bg-white text-blue-600 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {/* Chart Bars Grid or Empty State */}
      {totalInView === 0 ? (
        <div className="h-52 border-b border-slate-100 flex flex-col items-center justify-center text-center p-6 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200 my-auto">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-lg mb-2 shadow-2xs">
            📈
          </div>
          <p className="text-xs font-bold text-slate-800">Awaiting Reservation Velocity</p>
          <p className="text-[11px] text-slate-400 mt-0.5 max-w-sm">
            As students start reserving cameras, laptops, and equipment, your peak hours and daily demand trends will graph automatically.
          </p>
        </div>
      ) : (
        <div className="pt-6 flex items-end gap-3 sm:gap-6 h-52 border-b border-slate-100">
          {currentData.map((item) => {
            const heightPercent = maxVal > 0 ? Math.round((item.count / maxVal) * 100) : 0;

            return (
              <div
                key={item.label}
                className="flex-1 flex flex-col items-center gap-2 h-full justify-end group relative"
              >
                {/* Tooltip on Hover */}
                <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white text-[10px] font-bold py-1 px-2 rounded-md shadow pointer-events-none whitespace-nowrap z-10">
                  {item.count} bookings ({item.hours}h total)
                </div>

                <span className="text-[11px] font-mono font-bold text-slate-400 group-hover:text-blue-600 transition">
                  {item.count}
                </span>

                <div
                  style={{ height: `${Math.max(heightPercent, 4)}%` }}
                  className={`w-full rounded-t-lg transition-all duration-200 shadow-2xs ${
                    item.count > 0 ? 'bg-blue-600' : 'bg-slate-100'
                  }`}
                />

                <span className="text-xs font-bold text-slate-500 pt-1 truncate w-full text-center">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Footer Metrics */}
      <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
        <span className="font-semibold text-slate-700">
          Total in view: {totalInView} bookings
        </span>
        <span className="text-slate-600 font-medium bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
          Live institutional telemetry
        </span>
      </div>
    </div>
  );
}
