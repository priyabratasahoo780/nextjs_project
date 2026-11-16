'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface Booking {
  id: string;
  resourceTitle: string;
  category: string;
  location: string;
  date: string;
  timeSlot: string;
  status: 'Confirmed' | 'Pending' | 'Completed' | 'Cancelled';
}

const mockBookings: Booking[] = [
  {
    id: 'BK-1029',
    resourceTitle: 'Conference Room B (AV Equipped)',
    category: 'Meeting Rooms',
    location: 'Building 1, 2nd Floor',
    date: 'Nov 17, 2026',
    timeSlot: '10:00 AM - 12:30 PM',
    status: 'Confirmed',
  },
  {
    id: 'BK-1033',
    resourceTitle: 'Sony Alpha FX3 Cinema Camera Kit',
    category: 'Media & AV',
    location: 'Media Desk, Room 10',
    date: 'Nov 19, 2026',
    timeSlot: '02:00 PM - 06:00 PM',
    status: 'Pending',
  },
  {
    id: 'BK-1015',
    resourceTitle: 'High-Performance GPU Workstation',
    category: 'Computing Lab',
    location: 'Lab 402, Block C',
    date: 'Nov 12, 2026',
    timeSlot: '09:00 AM - 01:00 PM',
    status: 'Completed',
  },
  {
    id: 'BK-1008',
    resourceTitle: 'Podcast & Audio Studio Suite',
    category: 'Media & AV',
    location: 'Media Center, Room 12',
    date: 'Nov 05, 2026',
    timeSlot: '03:00 PM - 05:00 PM',
    status: 'Cancelled',
  },
];

export default function BookingsPage() {
  const [filter, setFilter] = useState<'All' | 'Confirmed' | 'Pending' | 'Completed'>('All');
  const [search, setSearch] = useState('');

  const filtered = mockBookings.filter((b) => {
    const matchesFilter = filter === 'All' || b.status === filter;
    const matchesSearch =
      b.resourceTitle.toLowerCase().includes(search.toLowerCase()) ||
      b.id.toLowerCase().includes(search.toLowerCase()) ||
      b.location.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getStatusBadge = (status: Booking['status']) => {
    switch (status) {
      case 'Confirmed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Pending':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Completed':
        return 'bg-slate-100 text-slate-700 border-slate-200';
      case 'Cancelled':
        return 'bg-red-50 text-red-600 border-red-200';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Bookings</h1>
          <p className="text-sm text-slate-500 mt-1">
            Review and track all your scheduled resource reservations.
          </p>
        </div>
        <Link
          href="/bookings/new"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg shadow-sm transition"
        >
          <span>+</span> New Reservation
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <input
          type="text"
          placeholder="Search by ID, resource, or venue..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 flex-1 max-w-sm"
        />

        <div className="flex items-center gap-2">
          {(['All', 'Confirmed', 'Pending', 'Completed'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                filter === tab
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Bookings List */}
      {filtered.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-xl border border-slate-200">
          <p className="text-slate-500 text-sm">No reservations found matching your criteria.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((booking) => (
            <div
              key={booking.id}
              className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:border-slate-300 transition flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-slate-400">
                    {booking.id}
                  </span>
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full border font-medium ${getStatusBadge(
                      booking.status
                    )}`}
                  >
                    {booking.status}
                  </span>
                  <span className="text-xs text-slate-400">• {booking.category}</span>
                </div>
                <h3 className="font-semibold text-slate-900 text-base">
                  {booking.resourceTitle}
                </h3>
                <div className="flex flex-wrap gap-4 text-xs text-slate-500 pt-1">
                  <span>📅 {booking.date}</span>
                  <span>⏱ {booking.timeSlot}</span>
                  <span>📍 {booking.location}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 self-start md:self-auto">
                <Link
                  href={`/bookings/${booking.id}`}
                  className="px-3.5 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-lg transition"
                >
                  View Details
                </Link>
                {booking.status === 'Confirmed' || booking.status === 'Pending' ? (
                  <button
                    onClick={() => alert(`Cancel request sent for ${booking.id}`)}
                    className="px-3.5 py-2 border border-red-200 text-red-600 hover:bg-red-50 text-xs font-medium rounded-lg transition cursor-pointer"
                  >
                    Cancel
                  </button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

