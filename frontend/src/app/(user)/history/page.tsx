'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface HistoryItem {
  id: string;
  resourceTitle: string;
  category: string;
  date: string;
  duration: string;
  returnedOn: string;
  condition: 'Good' | 'Excellent' | 'Minor Wear';
}

const historyRecords: HistoryItem[] = [
  {
    id: 'BK-1015',
    resourceTitle: 'High-Performance GPU Workstation',
    category: 'Computing Lab',
    date: 'Nov 12, 2026',
    duration: '4 hours',
    returnedOn: 'Nov 12, 2026, 01:05 PM',
    condition: 'Excellent',
  },
  {
    id: 'BK-1004',
    resourceTitle: 'Sony Alpha FX3 Cinema Camera Kit',
    category: 'Media & AV',
    date: 'Nov 01, 2026',
    duration: '1 day',
    returnedOn: 'Nov 02, 2026, 10:00 AM',
    condition: 'Good',
  },
  {
    id: 'BK-0992',
    resourceTitle: 'Conference Room Alpha',
    category: 'Meeting Rooms',
    date: 'Oct 24, 2026',
    duration: '2 hours',
    returnedOn: 'Oct 24, 2026, 04:00 PM',
    condition: 'Excellent',
  },
  {
    id: 'BK-0975',
    resourceTitle: '3D Printer Farm - Bambu Lab X1-Carbon',
    category: 'Hardware',
    date: 'Oct 18, 2026',
    duration: '5 hours',
    returnedOn: 'Oct 18, 2026, 06:15 PM',
    condition: 'Good',
  },
];

export default function HistoryPage() {
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = historyRecords.filter(
    (item) =>
      item.resourceTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Reservation History</h1>
          <p className="text-sm text-slate-500 mt-1">
            Complete archive of your past reservations, checkouts, and returns.
          </p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
        <input
          type="text"
          placeholder="Search past reservations..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 max-w-sm w-full"
        />
        <span className="text-xs text-slate-400">{filtered.length} total completed records</span>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold border-b border-slate-200">
              <tr>
                <th className="px-6 py-3.5">ID</th>
                <th className="px-6 py-3.5">Resource</th>
                <th className="px-6 py-3.5">Date & Duration</th>
                <th className="px-6 py-3.5">Return Recorded</th>
                <th className="px-6 py-3.5">Return Condition</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/50 transition">
                  <td className="px-6 py-4 font-mono text-xs font-semibold text-slate-500">
                    {item.id}
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-semibold text-slate-900">{item.resourceTitle}</p>
                    <p className="text-xs text-slate-400">{item.category}</p>
                  </td>
                  <td className="px-6 py-4 text-slate-600 text-xs">
                    <p className="font-medium text-slate-800">{item.date}</p>
                    <p>{item.duration}</p>
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-500">{item.returnedOn}</td>
                  <td className="px-6 py-4">
                    <span className="text-xs px-2.5 py-0.5 rounded-full font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {item.condition}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link
                      href={`/bookings/${item.id}`}
                      className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                    >
                      Receipt
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

