import React from 'react';

interface BookingChartProps {
  data?: { day: string; bookings: number; hours: number }[];
  title?: string;
}

const defaultChartData = [
  { day: 'Mon', bookings: 18, hours: 42 },
  { day: 'Tue', bookings: 24, hours: 56 },
  { day: 'Wed', bookings: 31, hours: 74 },
  { day: 'Thu', bookings: 28, hours: 68 },
  { day: 'Fri', bookings: 35, hours: 82 },
  { day: 'Sat', bookings: 12, hours: 26 },
  { day: 'Sun', bookings: 6, hours: 14 },
];

export default function BookingChart({
  data = defaultChartData,
  title = 'Weekly Booking Activity',
}: BookingChartProps) {
  const maxBookings = Math.max(...data.map((d) => d.bookings), 40);

  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-bold text-slate-900 text-base">{title}</h3>
          <p className="text-xs text-slate-500">Utilization & confirmed slots across the week</p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5 text-slate-600">
            <span className="h-3 w-3 rounded bg-blue-600 inline-block" />
            <span>Bookings</span>
          </div>
        </div>
      </div>

      <div className="pt-4 flex items-end gap-3 sm:gap-6 h-48 border-b border-slate-100">
        {data.map((item) => {
          const heightPercent = Math.round((item.bookings / maxBookings) * 100);
          return (
            <div key={item.day} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
              <span className="text-[10px] font-mono font-semibold text-slate-400 group-hover:text-blue-600 transition">
                {item.bookings}
              </span>
              <div
                style={{ height: `${heightPercent}%` }}
                className="w-full bg-blue-100 group-hover:bg-blue-600 rounded-t transition-all duration-200"
              />
              <span className="text-xs font-medium text-slate-500 pt-1">{item.day}</span>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between text-xs text-slate-400 pt-3">
        <span>Campus Schedule Active</span>
        <span>Peak Day: Friday (35 bookings)</span>
      </div>
    </div>
  );
}

