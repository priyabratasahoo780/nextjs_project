'use client';

import React, { useState } from 'react';
import Link from 'next/link';

export default function AvailabilityPage() {
  const [selectedDate, setSelectedDate] = useState('2026-11-17');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const resources = [
    {
      id: 'res-101',
      title: 'High-Performance GPU Workstation',
      category: 'Computing Lab',
      slots: [
        { time: '08:00 - 10:00', status: 'available' },
        { time: '10:00 - 12:00', status: 'booked' },
        { time: '12:00 - 14:00', status: 'available' },
        { time: '14:00 - 16:00', status: 'booked' },
        { time: '16:00 - 18:00', status: 'available' },
      ],
    },
    {
      id: 'res-102',
      title: 'Conference Room Alpha',
      category: 'Meeting Rooms',
      slots: [
        { time: '08:00 - 10:00', status: 'booked' },
        { time: '10:00 - 12:00', status: 'booked' },
        { time: '12:00 - 14:00', status: 'available' },
        { time: '14:00 - 16:00', status: 'available' },
        { time: '16:00 - 18:00', status: 'available' },
      ],
    },
    {
      id: 'res-103',
      title: 'Sony Alpha FX3 Cinema Camera Kit',
      category: 'Media & AV',
      slots: [
        { time: '08:00 - 10:00', status: 'available' },
        { time: '10:00 - 12:00', status: 'available' },
        { time: '12:00 - 14:00', status: 'booked' },
        { time: '14:00 - 16:00', status: 'booked' },
        { time: '16:00 - 18:00', status: 'booked' },
      ],
    },
    {
      id: 'res-105',
      title: '3D Printer Farm - Bambu Lab X1-Carbon',
      category: 'Hardware',
      slots: [
        { time: '08:00 - 10:00', status: 'available' },
        { time: '10:00 - 12:00', status: 'available' },
        { time: '12:00 - 14:00', status: 'available' },
        { time: '14:00 - 16:00', status: 'maintenance' },
        { time: '16:00 - 18:00', status: 'maintenance' },
      ],
    },
  ];

  const filtered = resources.filter(
    (r) => selectedCategory === 'All' || r.category === selectedCategory
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Resource Availability Calendar</h1>
        <p className="text-sm text-slate-500 mt-1">
          Check real-time schedule slots and spot available windows for instant reservation.
        </p>
      </div>

      {/* Control Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <label className="text-xs font-semibold text-slate-700">Date:</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-2">
          {['All', 'Computing Lab', 'Meeting Rooms', 'Media & AV', 'Hardware'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-5 text-xs text-slate-600">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-emerald-500 inline-block" /> Available
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-slate-300 inline-block" /> Booked
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-amber-400 inline-block" /> Maintenance
        </span>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="divide-y divide-slate-100">
          {filtered.map((item) => (
            <div key={item.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="md:w-1/3">
                <span className="text-xs font-medium text-blue-600">{item.category}</span>
                <h3 className="font-semibold text-slate-900 text-sm mt-0.5">{item.title}</h3>
                <Link
                  href={`/resources/${item.id}`}
                  className="text-xs text-slate-400 hover:text-blue-600 mt-1 inline-block"
                >
                  View Details &rarr;
                </Link>
              </div>

              <div className="flex-1 grid grid-cols-2 sm:grid-cols-5 gap-2">
                {item.slots.map((slot, idx) => (
                  <div
                    key={idx}
                    className={`p-2.5 rounded-lg border text-center text-xs font-medium transition ${
                      slot.status === 'available'
                        ? 'bg-emerald-50/60 border-emerald-200 text-emerald-800'
                        : slot.status === 'booked'
                        ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                        : 'bg-amber-50 border-amber-200 text-amber-700'
                    }`}
                  >
                    <p className="font-semibold">{slot.time}</p>
                    <p className="text-[10px] uppercase tracking-wider mt-0.5 capitalize">
                      {slot.status}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
