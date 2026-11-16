'use client';

import React, { useState } from 'react';

export default function AdminCalendarPage() {
  const [currentWeek] = useState('Nov 16 - Nov 22, 2026');

  const days = ['Mon 16', 'Tue 17', 'Wed 18', 'Thu 19', 'Fri 20'];

  const scheduleData = [
    {
      resource: 'Conference Room Alpha',
      location: 'Bldg 1, Fl 2',
      bookings: [
        { day: 'Mon 16', time: '10:00 - 12:00', title: 'Faculty Board Review', user: 'Dean Office' },
        { day: 'Wed 18', time: '14:00 - 16:30', title: 'Research Group Sync', user: 'AI Lab' },
        { day: 'Fri 20', time: '09:00 - 11:30', title: 'Advisory Panel', user: 'Prof. Miller' },
      ],
    },
    {
      resource: 'GPU Workstation #1 (RTX 4090)',
      location: 'Lab 402, Block C',
      bookings: [
        { day: 'Mon 16', time: '08:00 - 14:00', title: 'Deep Learning Training', user: 'Alex Chen' },
        { day: 'Tue 17', time: '12:00 - 18:00', title: 'Blender 3D Simulation', user: 'John Doe' },
        { day: 'Thu 19', time: '09:00 - 13:00', title: 'LLM Fine-tuning', user: 'Robotics Club' },
      ],
    },
    {
      resource: 'Sony FX3 Camera Kit',
      location: 'Media Desk',
      bookings: [
        { day: 'Tue 17', time: '14:00 - 18:00', title: 'Campus Tour Shooting', user: 'Media Club' },
        { day: 'Thu 19', time: '14:00 - 18:00', title: 'Thesis Documentary', user: 'Sarah Jenkins' },
      ],
    },
    {
      resource: 'Podcast & Audio Studio Booth',
      location: 'Studio 3',
      bookings: [
        { day: 'Wed 18', time: '11:00 - 13:00', title: 'University Podcast Ep. 42', user: 'Radio Guild' },
        { day: 'Fri 20', time: '15:00 - 17:00', title: 'Voiceover Recording', user: 'Film Dept' },
      ],
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Master Schedule Calendar</h1>
          <p className="text-sm text-slate-500 mt-1">
            Visual room and asset timetable overview for {currentWeek}.
          </p>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="grid grid-cols-6 border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
          <div className="p-3.5 border-r border-slate-200">Asset / Venue</div>
          {days.map((d) => (
            <div key={d} className="p-3.5 text-center border-r border-slate-200 last:border-r-0">
              {d}
            </div>
          ))}
        </div>

        <div className="divide-y divide-slate-100">
          {scheduleData.map((row, idx) => (
            <div key={idx} className="grid grid-cols-6 min-h-[100px] text-xs">
              {/* Asset Title */}
              <div className="p-3.5 border-r border-slate-100 bg-slate-50/30 flex flex-col justify-center">
                <p className="font-semibold text-slate-900">{row.resource}</p>
                <p className="text-slate-400 text-[11px] mt-0.5">{row.location}</p>
              </div>

              {/* Day slots */}
              {days.map((day) => {
                const booking = row.bookings.find((b) => b.day === day);
                return (
                  <div key={day} className="p-2 border-r border-slate-100 last:border-r-0 flex flex-col justify-center">
                    {booking ? (
                      <div className="p-2.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-900 shadow-xs">
                        <p className="font-bold text-[11px] truncate">{booking.title}</p>
                        <p className="text-[10px] text-blue-700 font-mono mt-0.5">{booking.time}</p>
                        <p className="text-[10px] text-slate-500 mt-0.5 truncate">{booking.user}</p>
                      </div>
                    ) : (
                      <div className="h-full w-full rounded flex items-center justify-center text-[10px] text-slate-300 hover:bg-slate-50 transition cursor-pointer">
                        + Open
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

